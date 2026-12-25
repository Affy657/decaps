using System.Buffers.Text;
using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class DeviceTests
{
    private static readonly SessionToken Session = SessionToken.Generate();

    [Fact]
    public void Belongs_to_the_session_that_registers_it()
    {
        Device.TryRegister(Session, SampleDevices.Address, SampleDevices.PublicKey, SampleDevices.Secret, out var device)
            .Should().BeTrue();

        device!.SessionHash.Should().Be(Session.Hash());
        device.Address.Value.Should().Be(SampleDevices.Address);
        device.PublicKey.Should().Be(SampleDevices.PublicKey);
        device.Secret.Should().Be(SampleDevices.Secret);
    }

    public static TheoryData<string?, string?, string?> Unusable => new()
    {
        { "https://example.com/push", SampleDevices.PublicKey, SampleDevices.Secret },
        { SampleDevices.Address, null, SampleDevices.Secret },
        { SampleDevices.Address, "not base64url!", SampleDevices.Secret },
        { SampleDevices.Address, Encode(length: 64, first: 4), SampleDevices.Secret },
        { SampleDevices.Address, Encode(length: 65, first: 2), SampleDevices.Secret },
        { SampleDevices.Address, SampleDevices.PublicKey, null },
        { SampleDevices.Address, SampleDevices.PublicKey, Encode(length: 15, first: 1) },
    };

    [Theory]
    [MemberData(nameof(Unusable))]
    public void Refuses_a_device_that_nothing_could_reach(string? address, string? publicKey, string? secret)
    {
        Device.TryRegister(Session, address, publicKey, secret, out var device).Should().BeFalse();

        device.Should().BeNull();
    }

    private static string Encode(int length, byte first)
    {
        var bytes = new byte[length];
        bytes[0] = first;
        return Base64Url.EncodeToString(bytes);
    }
}
