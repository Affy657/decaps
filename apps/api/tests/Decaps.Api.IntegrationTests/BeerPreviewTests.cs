using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerPreviewTests
{
    private static readonly Uri App = new("https://example.com");
    private static readonly BeerId Lune = new(Guid.Parse("01890000-0000-7000-8000-000000000001"));

    [Fact]
    public void Names_the_beer_and_its_address()
    {
        var preview = BeerPreview.For(BeerWith(members: 0, ratings: 0), App);

        preview.Title.Should().Be("Postiche Lune");
        preview.Address.AbsoluteUri.Should().Be($"https://example.com/beers/{Lune.Value}");
    }

    [Theory]
    [InlineData(0, 0, "Scanne-la pour l'ajouter à ta collection.")]
    [InlineData(1, 1, "Scanne-la pour l'ajouter à ta collection.")]
    [InlineData(2, 2, "2 membres l'ont dans leur collection. Et toi ?")]
    [InlineData(5, 3, "4,5 sur 5, d'après 3 notes. Et toi ?")]
    public void Says_what_the_members_think_of_it(int members, int ratings, string description) =>
        BeerPreview.For(BeerWith(members, ratings), App).Description.Should().Be(description);

    [Fact]
    public void Writes_a_name_as_text_never_as_a_tag()
    {
        var preview = BeerPreview.For(BeerWith(members: 0, ratings: 0, "</title><script>alert(1)</script>"), App);

        var page = preview.WriteInto("<head><title>Décaps'</title></head>");

        page.Should().NotContain("<script>")
            .And.Contain("<title>&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;</title>");
    }

    private static PublicBeer BeerWith(int members, int ratings, string name = "Postiche Lune")
    {
        Rating.TryCreate(4.5m, out var rating);
        var opinions = Enumerable.Range(0, members)
            .Select(member => new BeerOpinion(member < ratings ? rating : null, IsLiked: false));
        return new PublicBeer(
            new Beer { Id = Lune, Name = name },
            IsToFind: false,
            [],
            new BeerTotals([.. opinions]),
            TasteProfile: null);
    }
}
