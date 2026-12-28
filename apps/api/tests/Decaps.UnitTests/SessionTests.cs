using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SessionTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private static readonly SignInDevice Phone = new(DeviceSystem.Iphone, Browser.Safari);
    private static readonly SignInDevice Computer = new(DeviceSystem.Windows, Browser.Firefox);

    private readonly Session _session = Session.OpenAt(Now, new MemberId(Guid.CreateVersion7()), SessionToken.Generate(), Phone);

    [Fact]
    public void Remembers_when_and_where_it_was_opened()
    {
        _session.OpenedAt.Should().Be(Now);
        _session.Device.Should().Be(Phone);
        _session.LastUsedOn.Should().Be(new DateOnly(2026, 12, 28));
    }

    [Fact]
    public void Notes_its_use_once_a_day()
    {
        _session.TryUse(Computer, Now.AddHours(3)).Should().BeFalse();
        _session.Device.Should().Be(Phone);

        _session.TryUse(Computer, Now.AddHours(4)).Should().BeTrue();
        _session.Device.Should().Be(Computer);
        _session.LastUsedOn.Should().Be(new DateOnly(2026, 12, 29));
        _session.TryUse(Computer, Now.AddHours(5)).Should().BeFalse();
    }

    [Fact]
    public void Has_an_identifier_that_keeps_its_hash_secret()
    {
        var other = Session.OpenAt(Now, _session.MemberId, SessionToken.Generate(), Phone);

        _session.Id.Should().NotBe(other.Id);
        _session.TokenHash.Should().NotContain(_session.Id.Value.ToString("N"));
    }
}
