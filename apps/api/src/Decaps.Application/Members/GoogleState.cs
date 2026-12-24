using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record GoogleState(ScreenHash Screen, DateTimeOffset ExpiresAt);
