using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class ProfilePreviewTests
{
    private static readonly Uri App = new("https://example.com");

    [Theory]
    [InlineData("Lucas", "La collection de Lucas")]
    [InlineData("Yann", "La collection de Yann")]
    [InlineData("adrien", "La collection d'adrien")]
    [InlineData("Éloïse", "La collection d'Éloïse")]
    public void Names_the_collection_in_french(string name, string title)
    {
        ProfilePreview.For(ProfileOf(name, MemberLanguage.French), App).Title.Should().Be(title);
    }

    [Theory]
    [InlineData(MemberLanguage.French, 0, 0, "Scanne tes bières et compare ta collection à la sienne.")]
    [InlineData(MemberLanguage.French, 1, 1, "1 bière, 1 format. Et toi ?")]
    [InlineData(MemberLanguage.French, 47, 61, "47 bières, 61 formats. Et toi ?")]
    [InlineData(MemberLanguage.English, 0, 0, "Scan your beers and compare your collection with theirs.")]
    [InlineData(MemberLanguage.English, 1, 2, "1 beer, 2 formats. What about you?")]
    public void Counts_the_beers_and_the_formats(MemberLanguage language, int beers, int formats, string description)
    {
        ProfilePreview.For(ProfileOf("Lucas", language, beers, formats), App).Description.Should().Be(description);
    }

    [Fact]
    public void Writes_an_address_that_every_conversation_can_open()
    {
        ProfilePreview.For(ProfileOf("Zoé", MemberLanguage.French), App).Address.AbsoluteUri
            .Should().Be("https://example.com/Zo%C3%A9");
    }

    [Fact]
    public void Takes_the_place_of_the_preview_of_the_app()
    {
        var page = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "index.html"));

        var html = ProfilePreview.For(ProfileOf("Lucas", MemberLanguage.French), App).WriteInto(page);

        html.Should().Contain("<title>La collection de Lucas</title>")
            .And.Contain("<div id=\"root\"></div>");
        foreach (var name in new[] { "description", "og:title", "og:description", "og:image", "twitter:card" })
        {
            html.Should().Contain($"=\"{name}\"", Exactly.Once(), $"the page has one {name}");
        }
    }

    [Theory]
    [InlineData(
        MemberLanguage.French,
        "Lucas t'invite sur Décaps'",
        "Scanne tes bières et compare ta collection à la sienne.")]
    [InlineData(
        MemberLanguage.English,
        "Lucas invites you to Décaps'",
        "Scan your beers and compare your collection with theirs.")]
    public void Says_who_invites(MemberLanguage language, string title, string description)
    {
        var preview = ProfilePreview.ForInvitation(ProfileOf("Lucas", language, beers: 47, formats: 61), "secret", App);

        preview.Title.Should().Be(title);
        preview.Description.Should().Be(description);
    }

    [Fact]
    public void Keeps_the_invitation_in_the_address()
    {
        ProfilePreview.ForInvitation(ProfileOf("Zoé", MemberLanguage.French), "a&b c", App).Address.AbsoluteUri
            .Should().Be("https://example.com/Zo%C3%A9?invitation=a%26b%20c");
    }

    private static PublicProfile ProfileOf(string name, MemberLanguage language, int beers = 0, int formats = 0)
    {
        Username.TryCreate(name, out var username);
        return new PublicProfile(username, BadgeColor.Amber, Tier: null, language, beers, formats);
    }
}
