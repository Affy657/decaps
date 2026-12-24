using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ILoginCodeSender
{
    Task<bool> TrySendAsync(
        EmailAddress email,
        LoginDigits digits,
        MemberLanguage language,
        CancellationToken cancellationToken);
}
