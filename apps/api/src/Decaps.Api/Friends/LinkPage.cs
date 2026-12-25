using System.Net.Mime;
using System.Text;
using Decaps.Application.Friends;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

internal static class LinkPage
{
    public static async Task<ContentHttpResult> OpenAsync(
        IWebPage webPage,
        HttpContext context,
        Func<Uri, LinkPreview?> present,
        CancellationToken cancellationToken)
    {
        var page = await webPage.ReadAsync(cancellationToken);
        foreach (var (name, value) in page.Protections)
        {
            context.Response.Headers[name] = value;
        }

        return present(page.Address) is { } preview
            ? Html(preview.WriteInto(page.Html), StatusCodes.Status200OK)
            : Html(page.Html, StatusCodes.Status404NotFound);
    }

    private static ContentHttpResult Html(string page, int status) =>
        TypedResults.Content(page, MediaTypeNames.Text.Html, Encoding.UTF8, status);
}
