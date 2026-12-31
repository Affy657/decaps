namespace Decaps.Application.CutOuts;

public interface ICutOutLinks
{
    Task<Uri> OpenAsync(IReadOnlyList<PhotoToCutOut> photos, CancellationToken cancellationToken);
}
