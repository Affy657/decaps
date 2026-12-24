using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class SecretInvitationCheck(IOptions<SignInOptions> options) : IInvitationCheck
{
    public bool Accepts(string? invitation) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(invitation ?? string.Empty),
            Encoding.UTF8.GetBytes(options.Value.InvitationCode));
}
