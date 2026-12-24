using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class PrivateBeta(IMemberStore members, IAdminList admins, IInvitationCheck invitations)
{
    public async Task<bool> WelcomesAsync(EmailHash email, string? invitation, CancellationToken cancellationToken) =>
        invitations.Accepts(invitation)
        || await members.FindByEmailAsync(email, cancellationToken) is not null
        || admins.Contains(email);
}
