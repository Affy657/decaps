using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record WrittenFact(CatalogFact Fact, string EntryName, string? BreweryName);

public sealed record WrittenFacts(int Count, IReadOnlyList<WrittenFact> Latest);
