using System.Text.Encodings.Web;
using System.Text.RegularExpressions;
using System.Text.Unicode;

namespace Decaps.Api.Friends;

public sealed partial record LinkPreview(string Type, string Title, string Description, Uri Address)
{
    private const string Image = "/preview.jpg";
    private const string SiteName = "Décaps'";

    private static readonly HtmlEncoder Encoder = HtmlEncoder.Create(UnicodeRanges.All);

    public string WriteInto(string page) => PreviewOfTheApp().Replace(page, _ => Head(), 1);

    private string Head() => string.Join(
        "\n    ",
        $"<title>{Encoder.Encode(Title)}</title>",
        """<meta name="robots" content="noindex" />""",
        Named("description", Description),
        Property("og:type", Type),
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

    [GeneratedRegex("""<title>[^<]*</title>(?:\s*<meta\s+(?:property="og:|name="(?:description|twitter:card)")[^>]*>)*""")]
    private static partial Regex PreviewOfTheApp();
}
