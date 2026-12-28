using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Logging;

namespace Decaps.Infrastructure.Members;

public sealed partial class ConsoleSignInAlertSender(ILogger<ConsoleSignInAlertSender> logger) : ISignInAlertSender
{
    public Task<bool> TrySendAsync(
        EmailAddress email,
        SignInDevice device,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        LogAlert(logger, email.Value, DeviceNames.Of(device, language));
        return Task.FromResult(true);
    }

    [LoggerMessage(LogLevel.Information, "Sign-in alert for {Email}: {Device}. Without a Resend key, no email leaves.")]
    private static partial void LogAlert(ILogger logger, string email, string device);
}
