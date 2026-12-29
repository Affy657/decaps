using Decaps.Api.Breweries;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Api.Assistants;

public sealed record AuthorizationBody(
    string ResponseType,
    string ClientId,
    string RedirectUri,
    string CodeChallenge,
    string CodeChallengeMethod,
    string? Resource = null,
    string? State = null)
{
    public AuthorizationRequest ToRequest() =>
        new(ResponseType, ClientId, RedirectUri, CodeChallenge, CodeChallengeMethod, Resource, State);
}

public sealed record AuthorizationResponse(Uri Address);

public sealed record AssistantAccessResponse(
    DateTimeOffset ApprovedAt,
    DateTimeOffset ExpiresAt,
    DateTimeOffset LastUsedAt)
{
    public static AssistantAccessResponse? From(AssistantAccess? access, DateTimeOffset now) =>
        access is { LastUsedAt: { } lastUsedAt } && now < access.ExpiresAt
            ? new AssistantAccessResponse(access.ApprovedAt, access.ExpiresAt, lastUsedAt)
            : null;
}

public sealed record CatalogFactResponse(
    Guid Id,
    Guid? BeerId,
    Guid? BreweryId,
    string EntryName,
    CatalogField Field,
    string? Value,
    StoryTexts? Story,
    string Source,
    DateTimeOffset FilledAt,
    bool IsUndone)
{
    public static CatalogFactResponse From(WrittenFact written)
    {
        var fact = written.Fact;
        return new CatalogFactResponse(
            fact.Id.Value,
            fact.BeerId?.Value,
            fact.BreweryId?.Value,
            written.EntryName,
            fact.Field,
            Show(written),
            fact.Field == CatalogField.Story ? StoryTexts.From(EntryContent.ReadStory(fact.Value)) : null,
            fact.Source,
            fact.FilledAt,
            fact.IsUndone);
    }

    private static string? Show(WrittenFact written) => written.Fact.Field switch
    {
        CatalogField.Style => EnumNames.Of(Enum.Parse<BeerStyle>(written.Fact.Value)),
        CatalogField.Color => EnumNames.Of(Enum.Parse<BeerColor>(written.Fact.Value)),
        CatalogField.Brewery => written.BreweryName,
        _ => written.Fact.Value,
    };
}

public sealed record CatalogRepairResponse(
    Guid Id,
    RepairKind Kind,
    Guid? BeerId,
    string BeerName,
    IReadOnlyList<string> Codes,
    string Before,
    DateTimeOffset RepairedAt)
{
    public static CatalogRepairResponse From(CatalogRepair repair) => new(
        repair.Id.Value,
        repair.Kind,
        repair.BeerId?.Value,
        repair.BeerName,
        [.. repair.Codes.Select(code => code.Value)],
        repair.Before,
        repair.RepairedAt);
}

public sealed record AssistantResponse(
    string Address,
    AssistantAccessResponse? Access,
    int RepairCount,
    IReadOnlyList<CatalogRepairResponse> Repairs,
    int FactCount,
    IReadOnlyList<CatalogFactResponse> Facts);
