using System.Collections.Concurrent;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class SentAlerts : ISignInAlertSender
{
    private readonly ConcurrentQueue<(string Email, SignInDevice Device)> _alerts = [];

    public IReadOnlyList<SignInDevice> For(string email) =>
        [.. _alerts.Where(alert => alert.Email == email).Select(alert => alert.Device)];

    public Task<bool> TrySendAsync(
        EmailAddress email,
        SignInDevice device,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        _alerts.Enqueue((email.Value, device));
        return Task.FromResult(false);
    }
}
