using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISignInAlertSender
{
    Task<bool> TrySendAsync(
        EmailAddress email,
        SignInDevice device,
        MemberLanguage language,
        CancellationToken cancellationToken);
}
