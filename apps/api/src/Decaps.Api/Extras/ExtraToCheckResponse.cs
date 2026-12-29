using Decaps.Application.Extras;

namespace Decaps.Api.Extras;

public sealed record ExtraToCheckResponse(
    Guid Id,
    string Gtin,
    ExtraResponse Extra,
    string? Member,
    DateTimeOffset AddedAt,
    string Photo)
{
    public static ExtraToCheckResponse From(ExtraToCheck toCheck) => new(
        toCheck.Addition.Id.Value,
        toCheck.Addition.Gtin.Value,
        ExtraResponse.From(toCheck.Extra),
        toCheck.Member?.Username.Value,
        toCheck.Addition.AddedAt,
        $"{ApiAddress.Base}/admin/extra-additions/{toCheck.Addition.Id.Value}/photo");
}
