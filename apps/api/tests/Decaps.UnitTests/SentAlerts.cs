using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class SentAlerts : ISignInAlerts
{
    public List<(EmailAddress Email, SignInDevice Device, MemberLanguage Language)> Sent { get; } = [];

    public Task SendAsync(SignInAlert alert, EmailAddress email, SignInDevice device, MemberLanguage language)
    {
        Sent.Add((email, device, language));
        return Task.CompletedTask;
    }
}
