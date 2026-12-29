using Decaps.Application.Extras;

namespace Decaps.Api.Extras;

public sealed record OwnedExtraResponse(ExtraResponse Extra, DateTimeOffset AddedAt, decimal? Rating, bool Liked)
{
    public static OwnedExtraResponse From(OwnedExtra owned) => new(
        ExtraResponse.From(owned.Extra, owned.OwnPhoto),
        owned.Collected.AddedAt,
        owned.Collected.Rating?.Stars,
        owned.Collected.IsLiked);

    public static IReadOnlyList<OwnedExtraResponse> From(IReadOnlyList<OwnedExtra> owned) => [.. owned.Select(From)];
}
