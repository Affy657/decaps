using System.Collections.Frozen;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class ConfiguredAdminList(IOptions<AdminOptions> options, IIdentityHasher hasher) : IAdminList
{
    private readonly FrozenSet<EmailHash> _admins = options.Value.Emails.Select(email => Hash(email, hasher)).ToFrozenSet();

    public bool Contains(EmailHash email) => _admins.Contains(email);

    private static EmailHash Hash(string candidate, IIdentityHasher hasher) =>
        EmailAddress.TryCreate(candidate, out var email)
            ? hasher.Hash(email)
            : throw new InvalidOperationException("An email of the admin list is not valid.");
}
