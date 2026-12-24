using System.Net;
using System.Net.Http.Headers;
using Decaps.Application.Photos;
using Decaps.Domain.Photos;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Photos;

public sealed class CloudPhotoStore(HttpClient http, IOptions<PhotoOptions> options) : IPhotoStore
{
    public static readonly Uri Address = new("https://storage.googleapis.com/");

    private string Bucket => Uri.EscapeDataString(options.Value.Bucket);

    public async Task SaveAsync(PhotoName name, Photo photo, CancellationToken cancellationToken)
    {
        using var content = new ReadOnlyMemoryContent(photo.Content);
        content.Headers.ContentType = new MediaTypeHeaderValue(photo.MediaType);
        using var response = await http.PostAsync(
            new Uri($"upload/storage/v1/b/{Bucket}/o?uploadType=media&name={name.Value}", UriKind.Relative),
            content,
            cancellationToken);
        response.EnsureSuccessStatusCode();
    }

    public async Task<Photo?> ReadAsync(PhotoName name, CancellationToken cancellationToken)
    {
        using var response = await http.GetAsync(new Uri($"{PathOf(name)}?alt=media", UriKind.Relative), cancellationToken);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();
        return Photo.TryCreate(await response.Content.ReadAsByteArrayAsync(cancellationToken), out var photo) ? photo : null;
    }

    public async Task EraseAsync(PhotoName name, CancellationToken cancellationToken)
    {
        using var response = await http.DeleteAsync(new Uri(PathOf(name), UriKind.Relative), cancellationToken);
        if (response.StatusCode != HttpStatusCode.NotFound)
        {
            response.EnsureSuccessStatusCode();
        }
    }

    private string PathOf(PhotoName name) => $"storage/v1/b/{Bucket}/o/{name.Value}";
}
