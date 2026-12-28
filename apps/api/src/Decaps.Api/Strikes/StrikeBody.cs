using Decaps.Domain.Members;

namespace Decaps.Api.Strikes;

public sealed record StrikeBody(StrikeReason Reason, bool IsSerious = false);
