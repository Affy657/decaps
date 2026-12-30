using System.Buffers;
using System.Security.Cryptography;

namespace Decaps.Domain.Photos;

public readonly record struct PhotoName(string Value)
{
    private const int Length = 32;

    private static readonly SearchValues<char> Digits = SearchValues.Create("0123456789abcdef");

    public PhotoName OfLogo() => new($"logo-{Value}");

    public static PhotoName Generate() => new(RandomNumberGenerator.GetHexString(Length, lowercase: true));

    public static bool TryCreate(string? typed, out PhotoName name)
    {
        name = default;
        if (typed is not { Length: Length } || typed.AsSpan().ContainsAnyExcept(Digits))
        {
            return false;
        }

        name = new PhotoName(typed);
        return true;
    }

    public PhotoName InCatalog(PhotoSize size) => new($"catalog-{Value}-{CatalogPhoto.HeightOf(size)}");
}
