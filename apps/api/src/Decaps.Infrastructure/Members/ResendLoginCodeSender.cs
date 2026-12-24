using System.Net.Http.Headers;
using System.Net.Http.Json;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed partial class ResendLoginCodeSender(
    HttpClient http,
    IOptions<SignInOptions> options,
    ILogger<ResendLoginCodeSender> logger) : ILoginCodeSender
{
    public static readonly Uri Address = new("https://api.resend.com/");

    private static readonly Uri Emails = new("emails", UriKind.Relative);

    public async Task<bool> TrySendAsync(
        EmailAddress email,
        LoginDigits digits,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        var (subject, text, html) = LoginCodeEmail.For(digits, language);
        using var request = new HttpRequestMessage(HttpMethod.Post, Emails);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", options.Value.ResendApiKey);
        request.Content = JsonContent.Create(
            new { from = options.Value.EmailSender, to = new[] { email.Value }, subject, text, html });

        try
        {
            using var response = await http.SendAsync(request, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                LogRefusal(logger, (int)response.StatusCode);
            }

            return response.IsSuccessStatusCode;
        }
        catch (Exception failure)
            when (failure is HttpRequestException
                || (failure is TaskCanceledException && !cancellationToken.IsCancellationRequested))
        {
            LogFailure(logger, failure);
            return false;
        }
    }

    [LoggerMessage(LogLevel.Error, "Resend refused an email with the status {Status}.")]
    private static partial void LogRefusal(ILogger logger, int status);

    [LoggerMessage(LogLevel.Error, "Resend did not answer.")]
    private static partial void LogFailure(ILogger logger, Exception failure);
}
