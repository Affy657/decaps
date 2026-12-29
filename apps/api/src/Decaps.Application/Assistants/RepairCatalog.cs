using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed class RepairCatalog(
    ICatalogRepairs repairs,
    ICatalogEditor catalog,
    ICodeEditor codes,
    IFilledEntries entries,
    IAdditionReview review,
    AnnounceApprovals announceApprovals,
    TimeProvider time)
{
    public Task<RepairAnswer> ReplaceCodeAsync(
        NamedBeer beer,
        Gtin misread,
        Gtin right,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return RunOnTwoAsync(
            now,
            misread != right,
            async cancelled =>
            {
                var (refusal, known) = await FindAsync(beer, cancelled);
                return refusal
                    ?? RefuseCodeElsewhere(known, misread)
                    ?? Describe(
                        await codes.ReplaceAsync(misread, right, cancelled),
                        CatalogRepair.Replace(beer, misread, right, now));
            },
            cancellationToken);
    }

    public Task<RepairAnswer> MoveCodeAsync(
        Gtin code,
        NamedBeer from,
        NamedBeer to,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return RunOnTwoAsync(
            now,
            from.Id != to.Id,
            async cancelled =>
            {
                var (wrongFrom, known) = await FindAsync(from, cancelled);
                var (wrongTo, _) = await FindAsync(to, cancelled);
                return wrongFrom
                    ?? wrongTo
                    ?? RefuseCodeElsewhere(known, code)
                    ?? Describe(
                        await codes.MoveAsync(code, to.Id, cancelled),
                        CatalogRepair.Move(code, from, to, now));
            },
            cancellationToken);
    }

    public Task<RepairAnswer> MergeAsync(NamedBeer kept, NamedBeer duplicate, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return RunOnTwoAsync(
            now,
            kept.Id != duplicate.Id,
            async cancelled =>
            {
                var (wrongKept, _) = await FindAsync(kept, cancelled);
                var (wrongDuplicate, known) = await FindAsync(duplicate, cancelled);
                return wrongKept
                    ?? wrongDuplicate
                    ?? await RefuseAddedBeerAsync(kept, known, cancelled)
                    ?? Describe(
                        await catalog.MergeAsync(kept.Id, duplicate.Id, cancelled),
                        CatalogRepair.Merge(kept, duplicate, CodesOf(known), now));
            },
            cancellationToken);
    }

    public Task<RepairAnswer> ApproveAsync(
        AdditionId addition,
        NamedBeer beer,
        CanFacts facts,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return RunAsync(
            now,
            async cancelled =>
            {
                var (refusal, known) = await FindAsync(beer, cancelled);
                if (known is null)
                {
                    return refusal ?? new AttemptedRepair(RepairAnswer.NotFound);
                }

                return await review.FindToCheckAsync(addition, cancelled) is { } waiting && waiting.BeerId == beer.Id
                    ? RefuseAddition(waiting, known, facts)
                        ?? await ApproveAsync(waiting, known, facts, now, cancelled)
                    : new AttemptedRepair(RepairAnswer.NotWaiting);
            },
            cancellationToken);
    }

    private static AttemptedRepair? RefuseAddition(Addition waiting, CatalogBeer beer, CanFacts facts) => waiting.Kind switch
    {
        AdditionKind.Photo => new AttemptedRepair(RepairAnswer.PhotoToPrepare),
        AdditionKind.NewCode when beer.Entry.IsToCheck => new AttemptedRepair(RepairAnswer.BeerToCheck),
        AdditionKind.NewCode when facts.DescribeTheBeer => new AttemptedRepair(RepairAnswer.BeerAlreadyChecked),
        _ => RefuseCodeElsewhere(beer, waiting.Gtin),
    };

    private static Gtin[] CodesOf(CatalogBeer? beer) => [.. beer?.Codes.Select(code => code.Gtin) ?? []];

    private static AttemptedRepair? RefuseCodeElsewhere(CatalogBeer? beer, Gtin code) =>
        CodesOf(beer).Contains(code) ? null : new AttemptedRepair(RepairAnswer.CodeElsewhere);

    private static AttemptedRepair Describe(CatalogChange change, CatalogRepair repair) => change switch
    {
        CatalogChange.Done => new AttemptedRepair(RepairAnswer.Done, repair),
        CatalogChange.BeerToCheck => new AttemptedRepair(RepairAnswer.BeerToCheck),
        CatalogChange.CodeTaken => new AttemptedRepair(RepairAnswer.CodeTaken),
        CatalogChange.OnlyOneAlcoholFree => new AttemptedRepair(RepairAnswer.OnlyOneAlcoholFree),
        _ => new AttemptedRepair(RepairAnswer.NotFound),
    };

    private async Task<AttemptedRepair> ApproveAsync(
        Addition waiting,
        CatalogBeer known,
        CanFacts facts,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        var typed = known.Entry.Beer;
        var right = facts.Correct(typed);
        var change = await review.ApproveAsync(waiting.Id, at, cancellationToken);
        if (change == CatalogChange.Done && facts.DescribeTheBeer)
        {
            change = await catalog.CorrectAsync(right, cancellationToken);
        }

        if (change == CatalogChange.Done
            && facts.Format is { } format
            && known.Codes.Single(code => code.Gtin == waiting.Gtin).Format != format)
        {
            change = await catalog.CorrectAsync(
                BeerCode.Of(waiting.Gtin, typed.Id, format, volumeCentiliters: null),
                cancellationToken);
        }

        return Describe(change, CatalogRepair.Approve(typed, right, waiting.Gtin, at));
    }

    private Task<RepairAnswer> RunOnTwoAsync(
        DateTimeOffset now,
        bool areDifferent,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken) =>
        areDifferent ? RunAsync(now, attempt, cancellationToken) : Task.FromResult(RepairAnswer.SameTwice);

    private async Task<RepairAnswer> RunAsync(
        DateTimeOffset now,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken)
    {
        var answer = await repairs.RunAsync(now, attempt, cancellationToken);
        if (answer == RepairAnswer.Done)
        {
            await announceApprovals.ExecuteAsync(CancellationToken.None);
        }

        return answer;
    }

    private async Task<(AttemptedRepair? Refusal, CatalogBeer? Known)> FindAsync(
        NamedBeer named,
        CancellationToken cancellationToken)
    {
        var known = await catalog.ReadAsync(named.Id, cancellationToken);
        return known switch
        {
            null => (new AttemptedRepair(RepairAnswer.NotFound), null),
            _ when known.Entry.Beer.Name != named.Name => (new AttemptedRepair(RepairAnswer.WrongName), null),
            _ => (null, known),
        };
    }

    private async Task<AttemptedRepair?> RefuseAddedBeerAsync(
        NamedBeer kept,
        CatalogBeer? duplicate,
        CancellationToken cancellationToken) =>
        duplicate is { Entry: { IsToCheck: false, Beer.Id: var id } }
        && (await ReadAsync(kept.Id, cancellationToken) is { IsAdded: true }
            || await repairs.HasApprovedAsync(kept.Id, cancellationToken))
        && await ReadAsync(id, cancellationToken) is not { IsUntouchedAddition: true }
        && !await repairs.HasApprovedAsync(id, cancellationToken)
            ? new AttemptedRepair(RepairAnswer.AddedBeerKept)
            : null;

    private Task<FilledEntry?> ReadAsync(BeerId beer, CancellationToken cancellationToken) =>
        entries.ReadAsync(new EntryId.OfBeer(beer), cancellationToken);
}
