using Decaps.Domain.Extras;

namespace Decaps.Application.Extras;

public sealed record ScannedExtra(Extra Extra, CollectedExtra? Collected);
