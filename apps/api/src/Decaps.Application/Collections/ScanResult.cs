using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public abstract record ScanResult
{
    private ScanResult()
    {
    }

    public sealed record UnknownCode(bool IsFirstAddition) : ScanResult;

    public sealed record Pack : ScanResult;

    public sealed record NotABeer(ScannedExtra Extra) : ScanResult;

    public sealed record FormatNeeded(Beer Beer) : ScanResult;

    public sealed record NotOwned(BeerAmongFriends Beer, BeerFormat? Format, IReadOnlyList<SentBy> SentBy) : ScanResult;

    public sealed record OtherFormatOwned(OwnedBeer Beer, BeerFormat? Format) : ScanResult;

    public sealed record LimitReached(ScannedBeer? Scanned, TimeSpan Wait) : ScanResult;

    public sealed record Collected(
        ScanOutcome Outcome,
        OwnedBeer Beer,
        bool IsDiscovery,
        BeerFormat Format,
        bool IsFormatPicked,
        OwnedBeers Collection,
        IReadOnlyList<SentBy> SentBy) : ScanResult
    {
        public BeerTraits NewTraits => Collection.NewTraitsOf(Beer);

        public int EarnedExperience => Outcome switch
        {
            ScanOutcome.NewBeer => Progress.NewBeerExperience
                + FirstTimes.Of([NewTraits]).Experience
                + (IsDiscovery ? CatalogHelp.NewBeerExperience : 0),
            ScanOutcome.NewFormat => Progress.NewFormatExperience,
            _ => 0,
        };
    }
}
