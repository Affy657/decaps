using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class SecretInvitation(IOptions<SignInOptions> options) : IInvitation
{
    public string Code => options.Value.InvitationCode;

    public bool Accepts(string? invitation) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(invitation ?? string.Empty),
            Encoding.UTF8.GetBytes(Code));
}
