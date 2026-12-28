using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Web;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed class ResendSignInAlertSender(ResendEmails emails, IOptions<WebPageOptions> page) : ISignInAlertSender
{
    public Task<bool> TrySendAsync(
        EmailAddress email,
        SignInDevice device,
        MemberLanguage language,
        CancellationToken cancellationToken) =>
        page.Value.PublicUrl is { } site
            ? emails.TrySendAsync(email, SignInAlertEmail.For(device, language, site), cancellationToken)
            : Task.FromResult(false);
}
