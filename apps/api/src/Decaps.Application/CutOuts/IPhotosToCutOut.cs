namespace Decaps.Application.CutOuts;

public interface IPhotosToCutOut
{
    Task<IReadOnlyList<PhotoToCutOut>> ReadAsync(int limit, CancellationToken cancellationToken);

    Task<PhotoToCutOut?> FindAsync(Guid addition, CancellationToken cancellationToken);
}
