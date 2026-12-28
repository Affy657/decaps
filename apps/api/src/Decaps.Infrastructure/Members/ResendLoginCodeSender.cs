using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class ResendLoginCodeSender(ResendEmails emails) : ILoginCodeSender
{
    public Task<bool> TrySendAsync(
        EmailAddress email,
        LoginDigits digits,
        MemberLanguage language,
        CancellationToken cancellationToken) =>
        emails.TrySendAsync(email, LoginCodeEmail.For(digits, language), cancellationToken);
}
