using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record DoneRepairs(int Count, IReadOnlyList<CatalogRepair> Latest);
