namespace Decaps.Infrastructure.Photos;

public sealed class PhotoOptions
{
    public string Bucket { get; set; } = string.Empty;

    public Uri? EmulatorUrl { get; set; }
}
