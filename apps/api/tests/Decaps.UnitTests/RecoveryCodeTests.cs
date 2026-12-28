using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class RecoveryCodeTests
{
    [Fact]
    public void Is_read_back_however_it_is_typed()
    {
        var code = RecoveryCode.Generate();

        code.Value.Should().MatchRegex("^[2-9A-HJ-NP-Z]{5}-[2-9A-HJ-NP-Z]{5}$");
        foreach (var typed in new[]
        {
            code.Value,
            code.Value.ToLowerInvariant(),
            code.Value.Replace("-", string.Empty, StringComparison.Ordinal),
            $" {code.Value.Replace("-", " ", StringComparison.Ordinal)} ",
        })
        {
            RecoveryCode.TryCreate(typed, out var read).Should().BeTrue();
            read.Should().Be(code);
        }
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("123456")]
    [InlineData("ABCDE-FGHJ")]
    [InlineData("ABCDE-FGHJ0")]
    [InlineData("ABCDE-FGHJKL")]
    public void Refuses_what_cannot_be_one(string? typed)
    {
        RecoveryCode.TryCreate(typed, out _).Should().BeFalse();
    }

    [Fact]
    public void Stays_out_of_the_logs()
    {
        var code = RecoveryCode.Generate();

        code.ToString().Should().NotContain(code.Value);
    }
}
