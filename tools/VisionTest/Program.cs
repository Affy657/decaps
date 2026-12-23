using System.Diagnostics;
using System.Text;
using System.Text.Json;
using Anthropic;
using Anthropic.Exceptions;
using Anthropic.Models.Messages;
using Microsoft.Extensions.Configuration;

const int Concurrency = 4;
const string Unknown = "inconnue";

var modelId = args.Length > 0 ? args[0] : "claude-haiku-5-5";
var limit = args.Length > 1 ? int.Parse(args[1]) : int.MaxValue;

var configuration = new ConfigurationBuilder().AddUserSecrets<ModelPrice>().Build();
var apiKey = configuration["Anthropic:ApiKey"] ?? throw new InvalidOperationException("Clé d'API absente des secrets .NET.");
AnthropicClient client = new() { ApiKey = apiKey };

var root = FindRoot();
var photosFolder = Path.Combine(root, "data", "photos-off");
var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
var beers = JsonSerializer.Deserialize<List<Beer>>(File.ReadAllText(Path.Combine(root, "data", "catalogue", "bieres.json")), jsonOptions)!;
var cases = JsonSerializer.Deserialize<List<TestCase>>(File.ReadAllText(Path.Combine(photosFolder, "manifest.json")), jsonOptions)!;
cases = cases.Take(limit).ToList();

var knownIds = beers.Select(b => b.Id).ToHashSet();
var catalogue = string.Join('\n', beers.Select(b => $"{b.Id} | {b.Nom} | {b.Couleur} | {b.Style}"));
var systemPrompt = $"""
    Tu identifies une bière sur une photo, pour une appli de collection.
    Choisis dans le catalogue la bière exacte, d'après la marque et la variante lisibles sur l'étiquette.
    Le contenant ne compte pas : une canette et une bouteille de la même bière sont la même bière.
    Réponds "inconnue" si la bière n'est pas dans le catalogue ou si l'étiquette n'est pas lisible. N'invente aucun identifiant.
    Dans "autres", donne jusqu'à 3 autres bières du catalogue qui pourraient convenir.

    Catalogue, une bière par ligne : identifiant | nom | couleur | style
    {catalogue}
    """;

var schema = new Dictionary<string, JsonElement>
{
    ["type"] = JsonSerializer.SerializeToElement("object"),
    ["properties"] = JsonSerializer.SerializeToElement(new
    {
        id = new { type = "string" },
        confiance = new { type = "string", @enum = new[] { "haute", "moyenne", "basse" } },
        autres = new { type = "array", items = new { type = "string" } },
    }),
    ["required"] = JsonSerializer.SerializeToElement(new[] { "id", "confiance", "autres" }),
    ["additionalProperties"] = JsonSerializer.SerializeToElement(false),
};

async Task<CaseResult> RunCase(TestCase testCase)
{
    var bytes = await File.ReadAllBytesAsync(Path.Combine(photosFolder, testCase.Fichier));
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
                    new TextBlockParam { Text = "Quelle est cette bière ?" },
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
        var alternatives = answer.Autres.Take(3).ToList();
        var usage = response.Usage;
        return new CaseResult(
            testCase.Id, testCase.Nom, testCase.Attendu, answer.Id, answer.Confiance, alternatives,
            answer.Id == testCase.Attendu,
            answer.Id == testCase.Attendu || alternatives.Contains(testCase.Attendu),
            answer.Id == Unknown || knownIds.Contains(answer.Id),
            watch.ElapsedMilliseconds,
            usage.InputTokens, usage.OutputTokens, usage.CacheReadInputTokens ?? 0, usage.CacheCreationInputTokens ?? 0, null);
    }
    catch (Exception cause) when (cause is AnthropicApiException or JsonException)
    {
        return new CaseResult(testCase.Id, testCase.Nom, testCase.Attendu, "", "", [], false, false, false, watch.ElapsedMilliseconds, 0, 0, 0, 0, cause.Message);
    }
}

Console.WriteLine($"{modelId} : {cases.Count} photos");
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

var inCatalogue = results.Where(r => r.Attendu != Unknown && r.Erreur is null).ToList();
var outOfCatalogue = results.Where(r => r.Attendu == Unknown && r.Erreur is null).ToList();
var durations = results.Where(r => r.Erreur is null).Select(r => r.Ms).Order().ToList();
var price = ModelPrice.For(modelId);
var cost = results.Sum(r => (r.Input * price.Input + r.Output * price.Output + r.CacheRead * price.Input * 0.1 + r.CacheWrite * price.Input * 1.25) / 1_000_000);

Console.WriteLine($"erreurs : {results.Count(r => r.Erreur is not null)}");
Console.WriteLine($"dans le catalogue : {inCatalogue.Count(r => r.Top1)} / {inCatalogue.Count} en premier choix, {inCatalogue.Count(r => r.Top3)} / {inCatalogue.Count} avec les autres choix");
Console.WriteLine($"réponse « inconnue » à tort : {inCatalogue.Count(r => r.Reponse == Unknown)}");
Console.WriteLine($"hors catalogue : {outOfCatalogue.Count(r => r.Top1)} / {outOfCatalogue.Count} bien refusées");
Console.WriteLine($"identifiants inventés : {results.Count(r => r.Erreur is null && !r.IdValide)}");
if (durations.Count > 0)
{
    Console.WriteLine($"temps : médiane {durations[durations.Count / 2]} ms, 90 % sous {durations[(int)(durations.Count * 0.9)]} ms");
}

Console.WriteLine($"coût : {cost:F3} $, soit {cost / Math.Max(results.Count, 1):F4} $ par photo");
Console.WriteLine($"cache lu : {results.Sum(r => r.CacheRead)} jetons");

static string FindRoot()
{
    var folder = new DirectoryInfo(AppContext.BaseDirectory);
    while (folder is not null && !Directory.Exists(Path.Combine(folder.FullName, "catalogue")))
    {
        folder = folder.Parent;
    }

    return folder?.FullName ?? throw new InvalidOperationException("Dossier du projet introuvable.");
}

record Beer(string Id, string Nom, string Couleur, string Style);

record TestCase(string Id, string Attendu, string Nom, string Fichier);

record Answer(string Id, string Confiance, List<string> Autres);

record CaseResult(
    string Id, string Nom, string Attendu, string Reponse, string Confiance, List<string> Autres,
    bool Top1, bool Top3, bool IdValide, long Ms,
    long Input, long Output, long CacheRead, long CacheWrite, string? Erreur);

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
