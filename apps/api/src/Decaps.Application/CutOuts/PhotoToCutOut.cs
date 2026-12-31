using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Application.CutOuts;

public sealed record PhotoToCutOut(
    Guid AdditionId,
    PhotographedEntry Entry,
    string Name,
    BeerFormat Format,
    PhotoName Photo,
    Gtin Code,
    DateTimeOffset AddedAt,
    bool IsToCheck = false,
    bool BringsCode = false,
    bool ReplacesPhoto = false)
{
    public bool HasCodeToProve => IsToCheck && BringsCode;

    public PhotoName CutOutIn(PhotoSize size) => new($"cut-out-{AdditionId:N}-{CatalogPhoto.HeightOf(size)}");
}
