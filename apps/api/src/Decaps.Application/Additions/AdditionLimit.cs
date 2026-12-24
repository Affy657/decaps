using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public sealed record AdditionLimit(MemberId Member, int Count, DateTimeOffset Since);
