using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Application.CutOuts;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Google.Cloud.Storage.V1;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Photos;

public sealed class CloudCutOutLinks(HttpClient http, IOptions<PhotoOptions> options, Lazy<UrlSigner> signer) : ICutOutLinks
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromHours(1);

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false) },
    };

    private static readonly Dictionary<string, IEnumerable<string>> SentPhoto = new(StringComparer.Ordinal)
    {
        ["Content-Type"] = ["image/webp"],
        ["x-goog-content-length-range"] = [$"0,{Photo.MaximumWeight}"],
    };

    public async Task<Uri> OpenAsync(IReadOnlyList<PhotoToCutOut> photos, CancellationToken cancellationToken)
    {
        var additions = new List<LinkedPhoto>();
        foreach (var photo in photos)
        {
            additions.Add(new LinkedPhoto(
                photo.AdditionId,
                photo.Entry.Value,
                photo.Format,
                $"{photo.AdditionId}.jpg",
                await ToReadAsync(photo.Photo.Value, cancellationToken),
                await ToSendAsync(photo.CutOutIn(PhotoSize.Small), cancellationToken),
                await ToSendAsync(photo.CutOutIn(PhotoSize.Large), cancellationToken)));
        }

        var beers = photos.DistinctBy(photo => photo.Entry).Select(photo => new NamedEntry(photo.Entry.Value, photo.Name, []));
        var batch = $"cut-out-batch-{PhotoName.Generate().Value}";
        using var response = await http.PostAsJsonAsync(
            new Uri(
                $"upload/storage/v1/b/{Uri.EscapeDataString(options.Value.Bucket)}/o?uploadType=media&name={batch}",
                UriKind.Relative),
            new Batch(additions, [.. beers]),
            Json,
            cancellationToken);
        response.EnsureSuccessStatusCode();
        return await ToReadAsync(batch, cancellationToken);
    }

    private Task<Uri> ToReadAsync(string name, CancellationToken cancellationToken) =>
        SignAsync(name, HttpMethod.Get, headers: [], cancellationToken);

    private Task<Uri> ToSendAsync(PhotoName name, CancellationToken cancellationToken) =>
        SignAsync(name.Value, HttpMethod.Put, SentPhoto, cancellationToken);

    private async Task<Uri> SignAsync(
        string name,
        HttpMethod method,
        Dictionary<string, IEnumerable<string>> headers,
        CancellationToken cancellationToken)
    {
        if (options.Value.EmulatorUrl is { } emulator)
        {
            return new Uri(emulator, method == HttpMethod.Get
                ? $"storage/v1/b/{options.Value.Bucket}/o/{name}?alt=media"
                : $"{options.Value.Bucket}/{name}?X-Goog-Algorithm=none");
        }

        var request = UrlSigner.RequestTemplate
            .FromBucket(options.Value.Bucket)
            .WithObjectName(name)
            .WithHttpMethod(method)
            .WithRequestHeaders(headers);
        var lifetime = UrlSigner.Options.FromDuration(Lifetime).WithSigningVersion(SigningVersion.V4);
        return new Uri(await signer.Value.SignAsync(request, lifetime, cancellationToken));
    }

    private sealed record Batch(IReadOnlyList<LinkedPhoto> Additions, IReadOnlyList<NamedEntry> Beers);

    private sealed record LinkedPhoto(
        Guid Id,
        Guid Beer,
        BeerFormat Format,
        string Photo,
        Uri Address,
        Uri Small,
        Uri Large);

    private sealed record NamedEntry(Guid Id, string Name, IReadOnlyList<BeerFormat> PhotographedFormats);
}
