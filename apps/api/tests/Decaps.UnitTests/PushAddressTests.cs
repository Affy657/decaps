using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class PushAddressTests
{
    [Theory]
    [InlineData("https://fcm.googleapis.com/fcm/send/abc:DEF")]
    [InlineData("https://updates.push.services.mozilla.com/wpush/v2/abc")]
    [InlineData("https://web.push.apple.com/abc")]
    [InlineData("https://db5p.notify.windows.com/w/?token=abc%2bdef")]
    public void Accepts_the_push_service_of_a_browser(string candidate)
    {
        PushAddress.TryCreate(candidate, out var address).Should().BeTrue();

        address.Value.Should().Be(candidate);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("/fcm/send/abc")]
    [InlineData("http://fcm.googleapis.com/fcm/send/abc")]
    [InlineData("https://fcm.googleapis.com:8443/fcm/send/abc")]
    [InlineData("https://name:password@fcm.googleapis.com/fcm/send/abc")]
    [InlineData("https://localhost/abc")]
    [InlineData("https://169.254.169.254/computeMetadata/v1/")]
    [InlineData("https://storage.googleapis.com/abc")]
    [InlineData("https://push.apple.com.example.com/abc")]
    [InlineData("https://notpush.apple.com/abc")]
    public void Refuses_any_other_address(string? candidate)
    {
        PushAddress.TryCreate(candidate, out _).Should().BeFalse();
    }

    [Fact]
    public void Refuses_an_address_too_long_to_be_one()
    {
        var path = new string('a', PushAddress.MaximumLength);

        PushAddress.TryCreate($"https://web.push.apple.com/{path}", out _).Should().BeFalse();
    }
}
