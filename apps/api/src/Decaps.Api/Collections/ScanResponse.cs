using System.Text.Json.Serialization;
using Decaps.Api.Beers;
using Decaps.Api.Extras;
using Decaps.Api.Friends;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

[JsonPolymorphic(TypeDiscriminatorPropertyName = "outcome")]
[JsonDerivedType(typeof(NotOwned), "notOwned")]
[JsonDerivedType(typeof(OtherFormatOwned), "otherFormatOwned")]
[JsonDerivedType(typeof(NewBeer), "newBeer")]
[JsonDerivedType(typeof(NewFormat), "newFormat")]
[JsonDerivedType(typeof(AlreadyOwned), "alreadyOwned")]
[JsonDerivedType(typeof(FormatNeeded), "formatNeeded")]
[JsonDerivedType(typeof(LimitReached), "limitReached")]
[JsonDerivedType(typeof(Pack), "pack")]
[JsonDerivedType(typeof(NotABeer), "notABeer")]
[JsonDerivedType(typeof(UnknownCode), "unknownCode")]
public abstract record ScanResponse
{
    public static ScanResponse From(ScanResult result) => result switch
    {
        ScanResult.UnknownCode unknown => new UnknownCode(unknown.IsFirstAddition),
        ScanResult.Pack => new Pack(),
        ScanResult.NotABeer(var scanned) => NotABeer.From(scanned),
        ScanResult.FormatNeeded needed => new FormatNeeded(needed.Beer.Id.Value, needed.Beer.Name),
        ScanResult.NotOwned missing => new NotOwned(
            BeerResponse.From(missing.Beer, missing.SentBy),
            missing.IsDiscovery,
            missing.Format,
            missing.Collection.Beers.Count + 1,
            missing.EarnedExperience,
            NewTraitsResponse.From(missing.NewTraits),
            ExperienceGainsResponse.Current,
            missing.NextProgress.TierGainedWith(missing.EarnedExperience),
            ProgressResponse.From(missing.Collection.Progress),
            ProgressResponse.From(missing.NextProgress)),
        ScanResult.OtherFormatOwned other => new OtherFormatOwned(
            OwnedBeerResponse.From(other.Beer),
            other.Format,
            Progress.NewFormatExperience,
            other.NextProgress.TierGainedWith(Progress.NewFormatExperience),
            ProgressResponse.From(other.Collection.Progress),
            ProgressResponse.From(other.NextProgress)),
        ScanResult.LimitReached reached => new LimitReached(
            reached.Scanned is { } scanned ? ScannedBeerResponse.From(scanned) : null,
            (int)Math.Ceiling(reached.Wait.TotalSeconds)),
        ScanResult.Collected collected => From(collected),
        _ => throw new InvalidOperationException($"Unknown scan result: {result}"),
    };

    private static ScanResponse From(ScanResult.Collected collected)
    {
        var beer = OwnedBeerResponse.From(collected.Beer);
        var beerCount = collected.Collection.Beers.Count;
        var gainedTier = collected.Collection.Progress.TierGainedWith(collected.EarnedExperience);
        var progress = ProgressResponse.From(collected.Collection.Progress);
        return collected.Outcome switch
        {
            ScanOutcome.NewBeer =>
                new NewBeer(
                    beer,
                    collected.IsDiscovery,
                    collected.Format,
                    collected.IsFormatPicked,
                    beerCount,
                    collected.EarnedExperience,
                    NewTraitsResponse.From(collected.NewTraits),
                    ExperienceGainsResponse.Current,
                    gainedTier,
                    progress,
                    SentByResponse.From(collected.SentBy)),
            ScanOutcome.NewFormat =>
                new NewFormat(
                    beer,
                    collected.Format,
                    collected.IsFormatPicked,
                    collected.EarnedExperience,
                    gainedTier,
                    progress),
            _ => new AlreadyOwned(beer, collected.Format, collected.IsFormatPicked),
        };
    }
}

public sealed record NotOwned(
    BeerResponse CatalogBeer,
    bool Discovered,
    BeerFormat? Format,
    int BeerCount,
    int EarnedExperience,
    NewTraitsResponse NewTraits,
    ExperienceGainsResponse ExperienceGains,
    Tier? GainedTier,
    ProgressResponse Progress,
    ProgressResponse NextProgress) : ScanResponse;

public sealed record OtherFormatOwned(
    OwnedBeerResponse Beer,
    BeerFormat? Format,
    int EarnedExperience,
    Tier? GainedTier,
    ProgressResponse Progress,
    ProgressResponse NextProgress) : ScanResponse;

public sealed record NewBeer(
    OwnedBeerResponse Beer,
    bool Discovered,
    BeerFormat Format,
    bool IsFormatPicked,
    int BeerCount,
    int EarnedExperience,
    NewTraitsResponse NewTraits,
    ExperienceGainsResponse ExperienceGains,
    Tier? GainedTier,
    ProgressResponse Progress,
    IReadOnlyList<SentByResponse> SentBy) : ScanResponse;

public sealed record NewFormat(
    OwnedBeerResponse Beer,
    BeerFormat Format,
    bool IsFormatPicked,
    int EarnedExperience,
    Tier? GainedTier,
    ProgressResponse Progress) : ScanResponse;

public sealed record AlreadyOwned(OwnedBeerResponse Beer, BeerFormat Format, bool IsFormatPicked) : ScanResponse;

public sealed record FormatNeeded(Guid BeerId, string BeerName) : ScanResponse;

public sealed record LimitReached(ScannedBeerResponse? ScannedBeer, int WaitSeconds) : ScanResponse;

public sealed record Pack : ScanResponse;

public sealed record NotABeer(ExtraResponse Extra, OwnedExtraResponse? Owned) : ScanResponse
{
    public static NotABeer From(ScannedExtra scanned) => new(
        ExtraResponse.From(scanned.Extra, scanned.OwnPhoto),
        scanned.Collected is { } collected
            ? OwnedExtraResponse.From(new OwnedExtra(scanned.Extra, collected, scanned.OwnPhoto))
            : null);
}

public sealed record UnknownCode(bool IsFirstAddition) : ScanResponse;
