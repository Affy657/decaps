using Decaps.Domain.Members;

namespace Decaps.Api.Reviews;

public sealed record ReportApprovalBody(StrikeReason? Strike);

public sealed record ReportRejectionBody(bool IsAbusive = false);
