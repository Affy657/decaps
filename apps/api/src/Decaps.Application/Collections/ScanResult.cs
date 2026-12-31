using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public abstract record ScanResult
{
    private ScanResult()
    {
    }

    public sealed record UnknownCode(bool IsFirstAddition, Beer? WrittenAhead = null, bool IsExtra = false) : ScanResult;

    public sealed record Pack : ScanResult;

    public sealed record NotABeer(ScannedExtra Extra) : ScanResult;

    public sealed record FormatNeeded(Beer Beer) : ScanResult;

    public sealed record NotOwned(
        BeerAmongFriends Beer,
        BeerFormat? Format,
        OwnedBeers Collection,
        bool IsDiscovery,
        IReadOnlyList<SentBy> SentBy) : ScanResult
    {
        public BeerTraits NewTraits => Collection.NewTraitsWith(Beer.SeenTraits);

        public int EarnedExperience => Progress.ExperienceOf(NewTraits, IsDiscovery);

        public Progress NextProgress => Collection.Progress.After(EarnedExperience);
    }

    public sealed record OtherFormatOwned(OwnedBeer Beer, BeerFormat? Format, OwnedBeers Collection) : ScanResult
    {
        public Progress NextProgress => Collection.Progress.After(Progress.NewFormatExperience);
    }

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
            ScanOutcome.NewBeer => Progress.ExperienceOf(NewTraits, IsDiscovery),
            ScanOutcome.NewFormat => Progress.NewFormatExperience,
            _ => 0,
        };
    }
}
