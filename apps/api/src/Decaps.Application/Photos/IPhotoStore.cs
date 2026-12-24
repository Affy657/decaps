using Decaps.Domain.Photos;

namespace Decaps.Application.Photos;

public interface IPhotoStore
{
    Task SaveAsync(PhotoName name, Photo photo, CancellationToken cancellationToken);

    Task<Photo?> ReadAsync(PhotoName name, CancellationToken cancellationToken);

    Task EraseAsync(PhotoName name, CancellationToken cancellationToken);
}
