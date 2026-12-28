using Decaps.Domain.Members;

namespace Decaps.Api.Reviews;

public sealed record RejectionBody(StrikeReason? Strike);
