using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record ProposedFact(CatalogField Field, string? Value, string? Source);
