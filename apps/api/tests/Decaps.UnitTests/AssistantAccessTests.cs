using AwesomeAssertions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AssistantAccessTests
{
    private const string Client = "https://claude.ai/oauth/client";

    private static readonly DateTimeOffset Now = new(2026, 12, 28, 21, 0, 0, TimeSpan.Zero);
    private static readonly AssistantTokens First = AssistantTokens.Generate("approval");
    private static readonly AssistantTokens Second = AssistantTokens.Generate("approval");
    private static readonly AssistantTokens Third = AssistantTokens.Generate("approval");

    private readonly AssistantSecret _code = AssistantSecret.Generate();
    private readonly AssistantAccess _access;

    public AssistantAccessTests() => _access = AssistantAccess.Approve(
        new MemberId(Guid.NewGuid()),
        Client,
        SampleChallenge.Challenge,
        _code,
        Now);

    [Fact]
    public void Opens_nothing_before_the_code_is_exchanged()
    {
        _access.IsConnected.Should().BeFalse();
        _access.LastUsedAt.Should().BeNull();
        _access.Accepts(First.Access, Now).Should().BeFalse();
    }

    [Fact]
    public void Gives_tokens_that_last_an_hour_for_the_code()
    {
        Exchange(First, Now.AddSeconds(59)).Should().Be(TokenAnswer.Given);

        _access.IsConnected.Should().BeTrue();
        _access.LastUsedAt.Should().Be(Now.AddSeconds(59));
        _access.TokenExpiresAt.Should().Be(Now.AddSeconds(59).AddHours(1));
        _access.Accepts(First.Access, Now.AddMinutes(60)).Should().BeTrue();
        _access.Accepts(First.Access, Now.AddMinutes(61)).Should().BeFalse();
        _access.Accepts(new AssistantSecret(First.Refresh.Value), Now.AddMinutes(1)).Should().BeFalse();
    }

    [Fact]
    public void Refuses_a_code_after_a_minute() =>
        Exchange(First, Now.AddMinutes(1)).Should().Be(TokenAnswer.Refused);

    [Fact]
    public void Refuses_another_verifier_or_another_client()
    {
        _access.Exchange(_code, "another", Client, First, Now).Should().Be(TokenAnswer.Refused);
        _access.Exchange(_code, SampleChallenge.Verifier, "https://claude.ai/other", First, Now)
            .Should().Be(TokenAnswer.Refused);
        _access.Exchange(AssistantSecret.Generate(), SampleChallenge.Verifier, Client, First, Now)
            .Should().Be(TokenAnswer.Refused);
        _access.IsConnected.Should().BeFalse();
    }

    [Fact]
    public void Takes_a_code_used_twice_for_a_theft()
    {
        Exchange(First, Now);

        Exchange(Second, Now.AddSeconds(5)).Should().Be(TokenAnswer.Stolen);
    }

    [Fact]
    public void Replaces_both_tokens_at_each_refresh()
    {
        Exchange(First, Now);

        Refresh(First, Second, Now.AddMinutes(50)).Should().Be(TokenAnswer.Given);

        _access.Accepts(First.Access, Now.AddMinutes(50)).Should().BeFalse();
        _access.Accepts(Second.Access, Now.AddMinutes(109)).Should().BeTrue();
        _access.LastUsedAt.Should().Be(Now.AddMinutes(50));
    }

    [Fact]
    public void Lets_a_lost_answer_be_asked_again_for_a_minute()
    {
        Exchange(First, Now);
        Refresh(First, Second, Now.AddMinutes(50));

        Refresh(First, Third, Now.AddMinutes(50).AddSeconds(59)).Should().Be(TokenAnswer.Given);

        _access.Accepts(Second.Access, Now.AddMinutes(51)).Should().BeTrue();
        _access.Accepts(Third.Access, Now.AddMinutes(51)).Should().BeTrue();
        Refresh(First, First, Now.AddMinutes(51)).Should().Be(TokenAnswer.Stolen);
    }

    [Fact]
    public void Keeps_only_one_of_two_answers_after_the_next_refresh()
    {
        Exchange(First, Now);
        Refresh(First, Second, Now.AddMinutes(50));
        Refresh(First, Third, Now.AddMinutes(50));
        var fourth = AssistantTokens.Generate("approval");

        Refresh(Third, fourth, Now.AddMinutes(51)).Should().Be(TokenAnswer.Given);

        _access.Accepts(Second.Access, Now.AddMinutes(51)).Should().BeFalse();
        _access.Accepts(fourth.Access, Now.AddMinutes(51)).Should().BeTrue();
        Refresh(Second, First, Now.AddMinutes(51)).Should().Be(TokenAnswer.Stolen);
    }

    [Fact]
    public void Takes_an_old_refresh_token_for_a_theft()
    {
        Exchange(First, Now);
        Refresh(First, Second, Now.AddMinutes(50));

        Refresh(First, Third, Now.AddMinutes(51)).Should().Be(TokenAnswer.Stolen);
    }

    [Fact]
    public void Takes_a_refresh_token_older_than_the_last_one_for_a_theft()
    {
        Exchange(First, Now);
        Refresh(First, Second, Now);
        Refresh(Second, Third, Now.AddSeconds(1));

        Refresh(First, AssistantTokens.Generate("approval"), Now.AddSeconds(2)).Should().Be(TokenAnswer.Stolen);
    }

    [Fact]
    public void Refuses_a_refresh_from_another_client_or_before_the_code_is_exchanged()
    {
        Refresh(First, Second, Now).Should().Be(TokenAnswer.Refused);
        Exchange(First, Now);

        _access.Refresh(First.Refresh, "https://claude.ai/other", Second, Now).Should().Be(TokenAnswer.Refused);
    }

    [Fact]
    public void Ends_thirty_days_after_the_approval_whatever_happens()
    {
        Exchange(First, Now);
        var almost = Now.AddDays(30).AddMinutes(-10);

        Refresh(First, Second, almost).Should().Be(TokenAnswer.Given);

        _access.ExpiresAt.Should().Be(Now.AddDays(30));
        _access.TokenExpiresAt.Should().Be(_access.ExpiresAt);
        _access.Accepts(Second.Access, Now.AddDays(30)).Should().BeFalse();
        Refresh(Second, Third, Now.AddDays(30)).Should().Be(TokenAnswer.Refused);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("too-short")]
    [InlineData("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw+cM")]
    [InlineData("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM=")]
    public void Refuses_a_challenge_of_another_shape(string? candidate) =>
        CodeChallenge.TryCreate(candidate, out _).Should().BeFalse();

    [Fact]
    public void Never_writes_a_secret_in_a_log()
    {
        _code.ToString().Should().Be(nameof(AssistantSecret));
        First.ToString().Should().NotContainAny(First.Access.Value, First.Refresh.Value);
    }

    private TokenAnswer Exchange(AssistantTokens given, DateTimeOffset at) =>
        _access.Exchange(_code, SampleChallenge.Verifier, Client, given, at);

    private TokenAnswer Refresh(AssistantTokens used, AssistantTokens given, DateTimeOffset at) =>
        _access.Refresh(used.Refresh, Client, given, at);
}
