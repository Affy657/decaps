using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Logging;

namespace Decaps.Api.IntegrationTests;

public sealed class ConsoleLoginCodeSenderTests
{
    [Fact]
    public async Task Says_whose_code_it_is_so_that_several_people_can_sign_in_at_once()
    {
        var log = new RecordingLogger();
        EmailAddress.TryCreate("lucas@example.com", out var email);
        LoginDigits.TryCreate("012345", out var digits);

        await new ConsoleLoginCodeSender(log).TrySendAsync(
            email,
            digits,
            MemberLanguage.French,
            TestContext.Current.CancellationToken);

        log.Lines.Should().ContainSingle().Which.Should().Contain("Sign-in code: 012345 for lucas@example.com.");
    }

    private sealed class RecordingLogger : ILogger<ConsoleLoginCodeSender>
    {
        public List<string> Lines { get; } = [];

        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter) => Lines.Add(formatter(state, exception));
    }
}
