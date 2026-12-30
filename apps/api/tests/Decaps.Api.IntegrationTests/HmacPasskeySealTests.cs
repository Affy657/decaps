using System.Buffers.Text;
using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class HmacPasskeySealTests
{
    private const string Handle = "handle";
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 20, 0, 0, 125, TimeSpan.Zero);
    private static readonly KeyedHash Hash = new(Options.Create(new SignInOptions { EmailHashKey = "a key of sixteen" }));
    private static readonly HmacPasskeySeal Seal = new(Hash);

    [Theory]
    [InlineData(Handle)]
    [InlineData(null)]
    public void Reads_back_what_it_sealed(string? handle)
    {
        var challenge = Seal.Seal(handle, Now);

        Seal.Open(ClientDataWith(challenge)).Should().Be(new PasskeyChallenge(challenge, handle, Now));
    }

    [Fact]
    public void Never_gives_the_same_challenge_twice() =>
        Seal.Seal(memberHandle: null, Now).Should().NotBe(Seal.Seal(memberHandle: null, Now));

    [Theory]
    [InlineData(0, "another")]
    [InlineData(1, "1893456000000")]
    [InlineData(2, "00")]
    [InlineData(3, "00")]
    public void Refuses_a_challenge_with_an_altered_part(int part, string altered)
    {
        var parts = TextOf(Seal.Seal(Handle, Now)).Split('.');
        parts[part] = altered;

        Seal.Open(ClientDataWith(Encode(string.Join('.', parts)))).Should().BeNull();
    }

    [Fact]
    public void Refuses_what_the_same_key_signed_for_something_else()
    {
        var state = new HmacGoogleStateSeal(Hash).Seal(new GoogleState(ScreenHash.Of("key"), Now));

        Seal.Open(ClientDataWith(Encode(state))).Should().BeNull();
        Seal.Open(ClientDataWith(Encode("no part"))).Should().BeNull();
    }

    [Theory]
    [InlineData("null")]
    [InlineData("{}")]
    [InlineData("""{"challenge":"%"}""")]
    [InlineData("""{"challenge":3}""")]
    [InlineData("[")]
    public void Refuses_client_data_without_a_challenge(string json) => Seal.Open(Encode(json)).Should().BeNull();

    [Fact]
    public void Hides_the_member_behind_a_handle_that_never_changes()
    {
        var member = new MemberId(Guid.CreateVersion7());

        Seal.HandleOf(member).Should().Be(Seal.HandleOf(member)).And.NotBe(Seal.HandleOf(new MemberId(Guid.CreateVersion7())));
        Base64Url.DecodeFromChars(Seal.HandleOf(member)).Should().HaveCount(32);
    }

    private static string ClientDataWith(string challenge) => Encode(JsonSerializer.Serialize(new { challenge }));

    private static string Encode(string text) => Base64Url.EncodeToString(Encoding.UTF8.GetBytes(text));

    private static string TextOf(string encoded) => Encoding.UTF8.GetString(Base64Url.DecodeFromChars(encoded));
}
