using System.Collections.Concurrent;
using Decaps.Application.Photos;
using Decaps.Domain.Photos;

namespace Decaps.Tests;

internal sealed class InMemoryPhotoStore : IPhotoStore
{
    private readonly ConcurrentDictionary<PhotoName, Photo> _photos = [];

    public IReadOnlyDictionary<PhotoName, Photo> Photos => _photos;

    public PhotoName? Unreachable { get; set; }

    public PhotoName Add(byte[] content)
    {
        var name = PhotoName.Generate();
        _photos[name] = Photo.TryCreate(content, out var photo)
            ? photo
            : throw new ArgumentException("This is not a photo.", nameof(content));
        return name;
    }

    public Task SaveAsync(PhotoName name, Photo photo, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        _photos[name] = photo;
        return Task.CompletedTask;
    }

    public Task<Photo?> ReadAsync(PhotoName name, CancellationToken cancellationToken) =>
        Task.FromResult(_photos.GetValueOrDefault(name));

    public Task EraseAsync(PhotoName name, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        if (name == Unreachable)
        {
            throw new HttpRequestException("The photos are unreachable.");
        }

        _photos.TryRemove(name, out _);
        return Task.CompletedTask;
    }
}
