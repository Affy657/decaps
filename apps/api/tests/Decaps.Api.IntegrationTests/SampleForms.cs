using System.Net.Http.Headers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

internal static class SampleForms
{
    public static IReadOnlyDictionary<string, object> Addition(
        Guid scanId,
        string gtin,
        string? name = null,
        Guid? beerId = null,
        string format = "bottle33",
        byte[]? photo = null,
        byte[]? backPhoto = null)
    {
        var form = new Dictionary<string, object>(StringComparer.Ordinal)
        {
            ["scanId"] = scanId.ToString(),
            ["gtin"] = gtin,
            ["format"] = format,
            ["photo"] = photo ?? SamplePhotos.Jpeg(1200, 1600),
        };
        if (name is not null)
        {
            form["name"] = name;
        }

        if (beerId is { } beer)
        {
            form["beerId"] = beer.ToString();
        }

        if (backPhoto is not null)
        {
            form["backPhoto"] = backPhoto;
        }

        return form;
    }

    public static IReadOnlyDictionary<string, object> Extra(string gtin, string name, byte[]? photo = null) =>
        new Dictionary<string, object>(StringComparer.Ordinal)
        {
            ["gtin"] = gtin,
            ["name"] = name,
            ["format"] = "slimCan25",
            ["photo"] = photo ?? SamplePhotos.Jpeg(1200, 1600),
        };

    public static IReadOnlyDictionary<string, object> With(
        this IReadOnlyDictionary<string, object> form,
        params IEnumerable<(string Field, string Value)> added)
    {
        var completed = new Dictionary<string, object>(form, StringComparer.Ordinal);
        foreach (var (field, value) in added)
        {
            completed[field] = value;
        }

        return completed;
    }

    public static IReadOnlyDictionary<string, object> SinglePhoto(byte[] photo) =>
        new Dictionary<string, object>(StringComparer.Ordinal) { ["photo"] = photo };

    public static IReadOnlyDictionary<string, object> CatalogPhoto(byte[] small, byte[] large) =>
        new Dictionary<string, object>(StringComparer.Ordinal) { ["small"] = small, ["large"] = large };

    public static MultipartFormDataContent ContentOf(IReadOnlyDictionary<string, object> form)
    {
        var content = new MultipartFormDataContent();
        foreach (var (field, value) in form)
        {
            if (value is byte[] file)
            {
                var part = new ByteArrayContent(file);
                part.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
                content.Add(part, field, "beer.jpg");
            }
            else
            {
                content.Add(new StringContent((string)value), field);
            }
        }

        return content;
    }
}
