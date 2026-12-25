using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Logging;

namespace Decaps.Infrastructure.Members;

public sealed partial class ConsoleLoginCodeSender(ILogger<ConsoleLoginCodeSender> logger) : ILoginCodeSender
{
    public Task<bool> TrySendAsync(
        EmailAddress email,
        LoginDigits digits,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        LogCode(logger, digits.Value, email.Value);
        return Task.FromResult(true);
    }

    [LoggerMessage(LogLevel.Information, "Sign-in code: {Digits} for {Email}. Without a Resend key, no email leaves.")]
    private static partial void LogCode(ILogger logger, string digits, string email);
}
