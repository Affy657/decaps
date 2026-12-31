using Decaps.Application.CutOuts;

namespace Decaps.Api.IntegrationTests;

internal sealed class RecordedCutOuts : ICutOutLinks
{
    public IReadOnlyList<PhotoToCutOut> Opened { get; private set; } = [];

    public Task<Uri> OpenAsync(IReadOnlyList<PhotoToCutOut> photos, CancellationToken cancellationToken)
    {
        Opened = photos;
        return Task.FromResult(new Uri($"https://storage.example/cut-outs/{Guid.CreateVersion7()}"));
    }
}
