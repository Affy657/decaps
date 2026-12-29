using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record AnsweredFact(CatalogField Field, FactAnswer Answer);
