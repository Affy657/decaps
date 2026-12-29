using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record AttemptedRepair(RepairAnswer Answer, CatalogRepair? Repair = null);
