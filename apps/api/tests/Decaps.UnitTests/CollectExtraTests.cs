using AwesomeAssertions;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class CollectExtraTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 29, 20, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());

    private static readonly ExtraOpinion Loved = new(OfFiveStars(), IsLiked: true);

    private readonly InMemoryExtras _extras = new();

    [Fact]
    public async Task Adds_an_extra_and_gives_what_the_member_has()
    {
        (await CollectAsync(InMemoryExtras.Gull.Id)).Should().Equal(new OwnedExtra(InMemoryExtras.Gull, CollectedExtra.Add(Adrien, InMemoryExtras.Gull.Id, Loved, Now)));
    }

    [Fact]
    public async Task Adds_nothing_that_the_catalog_does_not_know()
    {
        (await CollectAsync(new ExtraId(Guid.CreateVersion7()))).Should().BeNull();

        _extras.Collected.Should().BeEmpty();
    }

    private Task<IReadOnlyList<OwnedExtra>?> CollectAsync(ExtraId extra) =>
        new CollectExtra(_extras, new FixedTime(Now)).ExecuteAsync(Adrien, extra, Loved, TestContext.Current.CancellationToken);

    private static Rating OfFiveStars() => Rating.TryCreate(5, out var rating) ? rating : default;
}
