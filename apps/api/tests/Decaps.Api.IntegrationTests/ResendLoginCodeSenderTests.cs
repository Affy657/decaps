using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class ResendLoginCodeSenderTests
{
    [Theory]
    [InlineData(MemberLanguage.French, "ton code", "10 minutes")]
    [InlineData(MemberLanguage.English, "your", "10 minutes")]
    public async Task Writes_the_code_in_the_language_of_the_person(
        MemberLanguage language,
        string subject,
        string duration)
    {
        using var resend = new FakeResend(HttpStatusCode.OK);

        (await resend.SendAsync(language)).Should().BeTrue();

        resend.Address.Should().Be(new Uri("https://api.resend.com/emails"));
        resend.Key.Should().Be("Bearer key");
        using var body = JsonDocument.Parse(resend.Body);
        var email = body.RootElement;
        email.GetProperty("from").GetString().Should().Be("Décaps' <codes@example.com>");
        email.GetProperty("to").EnumerateArray().Single().GetString().Should().Be("prenom@exemple.fr");
        email.GetProperty("subject").GetString().Should().StartWith("012345, ").And.Contain(subject);
        email.GetProperty("text").GetString().Should().Contain("012345").And.Contain(duration);
        email.GetProperty("html").GetString().Should().Contain("012345").And.Contain(duration);
    }

    [Theory]
    [InlineData(HttpStatusCode.TooManyRequests)]
    [InlineData(HttpStatusCode.Forbidden)]
    public async Task Says_when_the_email_is_refused(HttpStatusCode refusal)
    {
        using var resend = new FakeResend(refusal);

        (await resend.SendAsync(MemberLanguage.French)).Should().BeFalse();
    }

    [Fact]
    public async Task Says_when_the_service_is_down_or_silent()
    {
        using var down = new FakeResend(new HttpRequestException("down"));
        using var silent = new FakeResend(new TaskCanceledException("silent"));

        (await down.SendAsync(MemberLanguage.French)).Should().BeFalse();
        (await silent.SendAsync(MemberLanguage.French)).Should().BeFalse();
    }

    private sealed class FakeResend : HttpMessageHandler
    {
        private readonly HttpStatusCode _status;
        private readonly Exception? _failure;

        public FakeResend(HttpStatusCode status) => _status = status;

        public FakeResend(Exception failure) => _failure = failure;

        public Uri? Address { get; private set; }

        public string? Key { get; private set; }

        public string Body { get; private set; } = string.Empty;

        public async Task<bool> SendAsync(MemberLanguage language)
        {
            EmailAddress.TryCreate("prenom@exemple.fr", out var email);
            LoginDigits.TryCreate("012345", out var digits);
            using var http = new HttpClient(this, disposeHandler: false) { BaseAddress = ResendEmails.Address };
            var options = Options.Create(new SignInOptions
            {
                ResendApiKey = "key",
                EmailSender = "Décaps' <codes@example.com>",
            });
            var emails = new ResendEmails(http, options, NullLogger<ResendEmails>.Instance);
            return await new ResendLoginCodeSender(emails)
                .TrySendAsync(email, digits, language, TestContext.Current.CancellationToken);
        }

        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            if (_failure is not null)
            {
                throw _failure;
            }

            Address = request.RequestUri;
            Key = request.Headers.Authorization?.ToString();
            Body = await request.Content!.ReadAsStringAsync(cancellationToken);
            return new HttpResponseMessage(_status);
        }
    }
}
