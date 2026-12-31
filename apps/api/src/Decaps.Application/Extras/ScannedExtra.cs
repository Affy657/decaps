using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed record ScannedExtra(Extra Extra, CollectedExtra? Collected, PhotoName? OwnPhoto = null, bool IsToFind = false);
