using Decaps.Application.Extras;
using Decaps.Domain.Extras;

namespace Decaps.Api.Extras;

public sealed record ExtraToCheckResponse(
    Guid Id,
    string Gtin,
    ExtraResponse Extra,
    string? TypedName,
    string? Member,
    DateTimeOffset AddedAt,
    string Photo)
{
    public static ExtraToCheckResponse From(ExtraToCheck toCheck) => new(
        toCheck.Addition.Id.Value,
        toCheck.Addition.Gtin.Value,
        ExtraResponse.From(toCheck.Extra),
        toCheck.TypedName,
        toCheck.Member?.Username.Value,
        toCheck.Addition.AddedAt,
        PhotoOf(toCheck.Addition.Id));

    internal static string PhotoOf(ExtraAdditionId addition) =>
        $"{ApiAddress.Base}/admin/extra-additions/{addition.Value}/photo";
}
