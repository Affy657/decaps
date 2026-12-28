using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record WrittenFact(CatalogFact Fact, string EntryName, string? BreweryName)
{
    public const int ListLimit = 100;
}
