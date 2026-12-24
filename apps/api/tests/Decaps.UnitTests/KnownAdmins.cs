using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class KnownAdmins : IAdminList
{
    public HashSet<EmailHash> Emails { get; } = [];

    public bool Contains(EmailHash email) => Emails.Contains(email);
}
