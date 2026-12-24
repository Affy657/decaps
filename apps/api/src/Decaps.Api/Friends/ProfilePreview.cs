using System.Text.Encodings.Web;
using System.Text.RegularExpressions;
using System.Text.Unicode;
using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed partial record ProfilePreview(string Title, string Description, Uri Address)
{
    private const string Image = "/preview.jpg";
    private const string SiteName = "Décaps'";
    private const string LettersThatTakeAnApostrophe = "aeiouàáâãäåæèéêëìíîïòóôõöøœùúûü";

    private static readonly HtmlEncoder Encoder = HtmlEncoder.Create(UnicodeRanges.All);

    public static ProfilePreview For(PublicProfile profile, Uri app)
    {
        var name = profile.Username.Value;
        var address = new Uri(app, $"/{name}");
        return profile switch
        {
            { Language: MemberLanguage.French, BeerCount: 0 } => new(
                FrenchTitle(name),
                "Scanne tes bières et compare ta collection à la sienne.",
                address),
            { Language: MemberLanguage.French } => new(
                FrenchTitle(name),
                $"{Count(profile.BeerCount, "bière")}, {Count(profile.FormatCount, "format")}. Et toi ?",
                address),
            { BeerCount: 0 } => new(
                EnglishTitle(name),
                "Scan your beers and compare your collection with theirs.",
                address),
            _ => new(
                EnglishTitle(name),
                $"{Count(profile.BeerCount, "beer")}, {Count(profile.FormatCount, "format")}. What about you?",
                address),
        };
    }

    public string WriteInto(string page) => PageTitle().Replace(page, _ => Head(), 1);

    private string Head() => string.Join(
        "\n    ",
        $"<title>{Encoder.Encode(Title)}</title>",
        """<meta name="robots" content="noindex" />""",
        Named("description", Description),
        Property("og:type", "profile"),
        Property("og:site_name", SiteName),
        Property("og:title", Title),
        Property("og:description", Description),
        Property("og:url", Address.AbsoluteUri),
        Property("og:image", new Uri(Address, Image).AbsoluteUri),
        Named("twitter:card", "summary_large_image"));

    private static string Named(string name, string content) =>
        $"""<meta name="{name}" content="{Encoder.Encode(content)}" />""";

    private static string Property(string name, string content) =>
        $"""<meta property="{name}" content="{Encoder.Encode(content)}" />""";

    private static string FrenchTitle(string name) =>
        LettersThatTakeAnApostrophe.Contains(char.ToLowerInvariant(name[0]), StringComparison.Ordinal)
            ? $"La collection d'{name}"
            : $"La collection de {name}";

    private static string EnglishTitle(string name) => $"{name}'s collection";

    private static string Count(int count, string singular) => count == 1 ? $"1 {singular}" : $"{count} {singular}s";

    [GeneratedRegex("<title>[^<]*</title>")]
    private static partial Regex PageTitle();
}
