using System.Globalization;
using System.Text;
using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AuthenticatorSecretTests
{
    private static readonly AuthenticatorSecret Published =
        AuthenticatorSecret.Restore("12345678901234567890123456789012"u8.ToArray());

    private static readonly AuthenticatorSecret Known = AuthenticatorSecret.Restore("12345678901234567890"u8.ToArray());

    [Theory]
    [InlineData(59, "119246")]
    [InlineData(1111111109, "084774")]
    [InlineData(1111111111, "062674")]
    [InlineData(1234567890, "819424")]
    [InlineData(2000000000, "698825")]
    [InlineData(20000000000, "737706")]
    public void Gives_the_codes_published_in_the_standard(long second, string code)
    {
        Published.CodeAt(DateTimeOffset.FromUnixTimeSeconds(second)).Value.Should().Be(code);
    }

    [Fact]
    public void Writes_itself_the_way_the_apps_read_it()
    {
        Known.ToBase32().Should().Be("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
    }

    [Fact]
    public void Tells_the_app_whose_code_it_is_and_how_to_make_it()
    {
        Username.TryCreate("Zoé", out var account);

        Known.ToAddress(account).AbsoluteUri.Should().Be(
            "otpauth://totp/Decaps:Zo%C3%A9?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Decaps&algorithm=SHA256&digits=6&period=30");
    }

    [Fact]
    public void Is_new_each_time_and_stays_out_of_the_logs()
    {
        var secret = AuthenticatorSecret.Generate();

        secret.ToBase32().Should().HaveLength(32).And.NotBe(AuthenticatorSecret.Generate().ToBase32());
        string.Create(CultureInfo.InvariantCulture, $"{secret}").Should().NotContain(secret.ToBase32());
        Encoding.UTF8.GetString(Known.Bytes.Span).Should().Be("12345678901234567890");
    }
}
