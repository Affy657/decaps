using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed record OwnedExtra(Extra Extra, CollectedExtra Collected, PhotoName? OwnPhoto = null);
