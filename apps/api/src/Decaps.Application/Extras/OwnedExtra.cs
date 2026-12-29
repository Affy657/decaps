using Decaps.Domain.Extras;

namespace Decaps.Application.Extras;

public sealed record OwnedExtra(Extra Extra, CollectedExtra Collected);
