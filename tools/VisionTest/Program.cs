using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Anthropic;
using Anthropic.Exceptions;
using Anthropic.Models.Messages;
using Microsoft.Extensions.Configuration;

const int Concurrency = 4;
const string Unknown = "unknown";

var modelId = args.Length > 0 ? args[0] : "claude-haiku-5-5";
var limit = args.Length > 1 ? int.Parse(args[1]) : int.MaxValue;

var configuration = new ConfigurationBuilder().AddUserSecrets<ModelPrice>().Build();
var apiKey = configuration["Anthropic:ApiKey"] ?? throw new InvalidOperationException("API key missing from the .NET secrets.");
AnthropicClient client = new() { ApiKey = apiKey };

var root = FindRoot();
var photosFolder = Path.Combine(root, "data", "photos-off");
var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true, RespectRequiredConstructorParameters = true };
var beers = JsonSerializer.Deserialize<List<Beer>>(File.ReadAllText(Path.Combine(root, "data", "catalogue", "bieres.json")), jsonOptions)!;
var cases = JsonSerializer.Deserialize<List<TestCase>>(File.ReadAllText(Path.Combine(photosFolder, "manifest.json")), jsonOptions)!;
cases = cases.Take(limit).ToList();

var knownIds = beers.Select(b => b.Id).ToHashSet();
var catalog = string.Join('\n', beers.Select(b => $"{b.Id} | {b.Name} | {b.Color} | {b.Style}"));
var systemPrompt = $"""
    You identify a beer in a photo, for a collection app.
    Pick the exact beer from the catalog, based on the brand and the variant that can be read on the label.
    The container does not matter: a can and a bottle of the same beer are the same beer.
    Answer "unknown" if the beer is not in the catalog or if the label cannot be read. Never make up an identifier.
    In "others", give up to 3 other beers from the catalog that could match.

    Catalog, one beer per line: identifier | name | color | style
    {catalog}
    """;

var schema = new Dictionary<string, JsonElement>
{
    ["type"] = JsonSerializer.SerializeToElement("object"),
    ["properties"] = JsonSerializer.SerializeToElement(new
    {
        id = new { type = "string" },
        confidence = new { type = "string", @enum = new[] { "high", "medium", "low" } },
        others = new { type = "array", items = new { type = "string" } },
    }),
    ["required"] = JsonSerializer.SerializeToElement(new[] { "id", "confidence", "others" }),
    ["additionalProperties"] = JsonSerializer.SerializeToElement(false),
};

async Task<CaseResult> RunCase(TestCase testCase)
{
    var bytes = await File.ReadAllBytesAsync(Path.Combine(photosFolder, testCase.File));
    var mediaType = bytes[0] == 0x89 ? MediaType.ImagePng : MediaType.ImageJpeg;
    var request = new MessageCreateParams
    {
        Model = modelId,
        MaxTokens = 2000,
        OutputConfig = new OutputConfig
        {
            Effort = Effort.Low,
            Format = new JsonOutputFormat { Schema = schema },
        },
        System = new List<TextBlockParam> { new() { Text = systemPrompt, CacheControl = new CacheControlEphemeral() } },
        Messages =
        [
            new UserMessageParam
            {
                Content = new List<ContentBlockParam>
                {
                    new ImageBlockParam { Source = new Base64ImageSource { Data = Convert.ToBase64String(bytes), MediaType = mediaType } },
                    new TextBlockParam { Text = "Which beer is this?" },
                },
            },
        ],
    };

    var watch = Stopwatch.StartNew();
    try
    {
        var response = await client.Messages.Create(request);
        watch.Stop();
        var text = string.Concat(response.Content.Select(b => b.Value).OfType<TextBlock>().Select(t => t.Text));
        var answer = JsonSerializer.Deserialize<Answer>(text, jsonOptions)!;
        var alternatives = answer.Others.Take(3).ToList();
        var usage = response.Usage;
        return new CaseResult(
            testCase.Id, testCase.Name, testCase.Expected, answer.Id, answer.Confidence, alternatives,
            answer.Id == testCase.Expected,
            answer.Id == testCase.Expected || alternatives.Contains(testCase.Expected),
            answer.Id == Unknown || knownIds.Contains(answer.Id),
            watch.ElapsedMilliseconds,
            usage.InputTokens, usage.OutputTokens, usage.CacheReadInputTokens ?? 0, usage.CacheCreationInputTokens ?? 0, null);
    }
    catch (Exception cause) when (cause is AnthropicApiException or JsonException)
    {
        return new CaseResult(testCase.Id, testCase.Name, testCase.Expected, "", "", [], false, false, false, watch.ElapsedMilliseconds, 0, 0, 0, 0, cause.Message);
    }
}

Console.WriteLine($"{modelId}: {cases.Count} photos");
var results = new List<CaseResult> { await RunCase(cases[0]) };
using var gate = new SemaphoreSlim(Concurrency);
var tasks = cases.Skip(1).Select(async testCase =>
{
    await gate.WaitAsync();
    try
    {
        return await RunCase(testCase);
    }
    finally
    {
        gate.Release();
    }
});
results.AddRange(await Task.WhenAll(tasks));

var outputPath = Path.Combine(root, "data", $"vision-{modelId}.json");
await File.WriteAllTextAsync(outputPath, JsonSerializer.Serialize(results, new JsonSerializerOptions { WriteIndented = true, Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping }), Encoding.UTF8);

var inCatalog = results.Where(r => r.Expected != Unknown && r.Error is null).ToList();
var outOfCatalog = results.Where(r => r.Expected == Unknown && r.Error is null).ToList();
var durations = results.Where(r => r.Error is null).Select(r => r.Ms).Order().ToList();
var price = ModelPrice.For(modelId);
var cost = results.Sum(r => (r.Input * price.Input + r.Output * price.Output + r.CacheRead * price.Input * 0.1 + r.CacheWrite * price.Input * 1.25) / 1_000_000);

Console.WriteLine($"errors: {results.Count(r => r.Error is not null)}");
Console.WriteLine($"in the catalog: {inCatalog.Count(r => r.Top1)} / {inCatalog.Count} as first choice, {inCatalog.Count(r => r.Top3)} / {inCatalog.Count} with the other choices");
Console.WriteLine($"wrongly answered \"unknown\": {inCatalog.Count(r => r.Answer == Unknown)}");
Console.WriteLine($"out of catalog: {outOfCatalog.Count(r => r.Top1)} / {outOfCatalog.Count} correctly refused");
Console.WriteLine($"made-up identifiers: {results.Count(r => r.Error is null && !r.IsIdValid)}");
if (durations.Count > 0)
{
    Console.WriteLine($"time: median {durations[durations.Count / 2]} ms, 90% under {durations[(int)(durations.Count * 0.9)]} ms");
}

Console.WriteLine($"cost: ${cost:F3}, or ${cost / Math.Max(results.Count, 1):F4} per photo");
Console.WriteLine($"cache read: {results.Sum(r => r.CacheRead)} tokens");

static string FindRoot()
{
    var folder = new DirectoryInfo(AppContext.BaseDirectory);
    while (folder is not null && !Directory.Exists(Path.Combine(folder.FullName, "catalogue")))
    {
        folder = folder.Parent;
    }

    return folder?.FullName ?? throw new InvalidOperationException("Project folder not found.");
}

record Beer(
    string Id,
    [property: JsonPropertyName("nom")] string Name,
    [property: JsonPropertyName("couleur")] string Color,
    string Style);

record TestCase(string Id, string Expected, string Name, string File);

record Answer(string Id, string Confidence, List<string> Others);

record CaseResult(
    string Id, string Name, string Expected, string Answer, string Confidence, List<string> Others,
    bool Top1, bool Top3, bool IsIdValid, long Ms,
    long Input, long Output, long CacheRead, long CacheWrite, string? Error);

record ModelPrice(double Input, double Output)
{
    public static ModelPrice For(string model) => model switch
    {
        "claude-haiku-5-5" => new ModelPrice(0.10, 0.50),
        "claude-sonnet-5-5" => new ModelPrice(2, 10),
        "claude-opus-5-5" => new ModelPrice(4, 20),
        _ => new ModelPrice(0, 0),
    };
}
