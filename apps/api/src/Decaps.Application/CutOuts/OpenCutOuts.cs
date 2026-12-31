namespace Decaps.Application.CutOuts;

public sealed class OpenCutOuts(IPhotosToCutOut waitingPhotos, ICutOutLinks links)
{
    public const int MostPhotos = 20;

    public async Task<OpenedCutOuts> ExecuteAsync(CancellationToken cancellationToken)
    {
        var photos = await waitingPhotos.ReadAsync(MostPhotos, cancellationToken);
        return new OpenedCutOuts(photos, photos.Count == 0 ? null : await links.OpenAsync(photos, cancellationToken));
    }
}
