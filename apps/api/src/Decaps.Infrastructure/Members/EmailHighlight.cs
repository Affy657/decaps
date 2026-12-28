using System.Net;

namespace Decaps.Infrastructure.Members;

public sealed record EmailHighlight(string Text, string Html)
{
    public static EmailHighlight OfDigits(string digits) => new(
        digits,
        $"""<p style="margin:20px 0;font-size:36px;font-weight:bold;letter-spacing:6px">{digits}</p>""");

    public static EmailHighlight OfLink(string label, Uri address) => new(
        $"{label}\n{address.AbsoluteUri}",
        $"""
        <p style="margin:24px 0"><a href="{address.AbsoluteUri}" style="display:inline-block;background:#2e1207;color:#fff7e3;border-radius:16px;padding:12px 20px;font-size:16px;font-weight:bold;text-decoration:none">{WebUtility.HtmlEncode(label)}</a></p>
        """);
}
