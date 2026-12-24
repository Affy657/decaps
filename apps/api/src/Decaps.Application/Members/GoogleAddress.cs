using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record GoogleAddress(EmailAddress Email, bool IsManagedByGoogle);
