using System.Text.Json.Serialization;

namespace VisionTest;

internal sealed record Beer(
    string Id,
    [property: JsonPropertyName("nom")] string Name,
    [property: JsonPropertyName("couleur")] string Color,
    string Style);

internal sealed record TestCase(string Id, string Expected, string Name, string File);

internal sealed record Answer(string Id, string Confidence, List<string> Others);

internal sealed record CaseResult(
    string Id, string Name, string Expected, string Answer, string Confidence, List<string> Others,
    bool Top1, bool Top3, bool IsIdValid, long Ms,
    long Input, long Output, long CacheRead, long CacheWrite, string? Error);

internal sealed record ModelPrice(double Input, double Output)
{
    public static ModelPrice For(string model) => model switch
    {
        "claude-haiku-5-5" => new ModelPrice(0.10, 0.50),
        "claude-sonnet-5-5" => new ModelPrice(2, 10),
        "claude-opus-5-5" => new ModelPrice(4, 20),
        _ => new ModelPrice(0, 0),
    };
}
