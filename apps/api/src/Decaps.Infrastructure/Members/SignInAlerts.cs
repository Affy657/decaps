using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Logging;

namespace Decaps.Infrastructure.Members;

public sealed partial class SignInAlerts(
    ISignInAlertStore store,
    ISignInAlertSender sender,
    TimeProvider time,
    ILogger<SignInAlerts> logger) : ISignInAlerts
{
    private static readonly TimeSpan LongestWait = TimeSpan.FromSeconds(5);

    public async Task SendAsync(
        SignInAlert alert,
        EmailAddress email,
        SignInDevice device,
        MemberLanguage language)
    {
        using var deadline = new CancellationTokenSource(LongestWait, time);
        try
        {
            if (await store.AddUnlessTooManyAsync(alert, deadline.Token))
            {
                await sender.TrySendAsync(email, device, language, deadline.Token);
            }
            else
            {
                LogLimit(logger);
            }
        }
        catch (Exception failure)
        {
            LogFailure(logger, failure);
        }
    }

    [LoggerMessage(LogLevel.Warning, "An alert about a new device did not leave, the limit of the day is reached.")]
    private static partial void LogLimit(ILogger logger);

    [LoggerMessage(LogLevel.Error, "An alert about a new device did not leave.")]
    private static partial void LogFailure(ILogger logger, Exception failure);
}
