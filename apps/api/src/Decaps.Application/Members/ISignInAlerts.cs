using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISignInAlerts
{
    Task SendAsync(SignInAlert alert, EmailAddress email, SignInDevice device, MemberLanguage language);
}
