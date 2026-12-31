using Decaps.Domain.Photos;

namespace Decaps.Application.Collections;

public sealed record SentPhoto(PhotoName? Own, bool IsToRetake);
