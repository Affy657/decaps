using System.IO.Compression;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

const string ExportUrl = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz";
const int ProgressEvery = 500_000;

var outputPath = Path.GetFullPath(args.Length > 0 ? args[0] : "data/off-bieres.jsonl");
Directory.CreateDirectory(Path.GetDirectoryName(outputPath)!);

using var http = new HttpClient { Timeout = Timeout.InfiniteTimeSpan };
http.DefaultRequestHeaders.UserAgent.ParseAdd("DecapsCatalogImport/0.1");

using var response = await http.GetAsync(ExportUrl, HttpCompletionOption.ResponseHeadersRead);
response.EnsureSuccessStatusCode();

await using var network = await response.Content.ReadAsStreamAsync();
await using var gzip = new GZipStream(network, CompressionMode.Decompress);
using var reader = new StreamReader(gzip, Encoding.UTF8);

var headerLine = await reader.ReadLineAsync() ?? throw new InvalidOperationException("Export vide.");
var columns = headerLine.Split('\t');
var indexes = columns.Select((name, index) => (name, index)).ToDictionary(c => c.name, c => c.index);

string Field(string[] row, string name) =>
    indexes.TryGetValue(name, out var index) && index < row.Length ? row[index].Trim() : "";

var jsonOptions = new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };
long lines = 0;
long beers = 0;
long malformed = 0;

await using var output = new StreamWriter(outputPath, append: false, new UTF8Encoding(false));
while (await reader.ReadLineAsync() is { } line)
{
    lines++;
    if (lines % ProgressEvery == 0)
    {
        Console.WriteLine($"{lines} lignes lues, {beers} bières gardées");
    }

    var row = line.Split('\t');
    if (row.Length < columns.Length)
    {
        malformed++;
        continue;
    }

    if (!Field(row, "categories_tags").Contains("en:beers", StringComparison.Ordinal)
        || !Field(row, "countries_tags").Contains("en:france", StringComparison.Ordinal))
    {
        continue;
    }

    var beer = new
    {
        code = Field(row, "code"),
        name = Field(row, "product_name"),
        brands = Field(row, "brands"),
        quantity = Field(row, "quantity"),
        alcohol = Field(row, "alcohol_100g"),
        categories = Field(row, "categories_en"),
        image = Field(row, "image_url"),
    };
    await output.WriteLineAsync(JsonSerializer.Serialize(beer, jsonOptions));
    beers++;
}

Console.WriteLine($"Terminé : {lines} lignes, {beers} bières, {malformed} lignes mal formées");
