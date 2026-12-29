using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed class RepairCatalog(
    ICatalogRepairs repairs,
    ICatalogEditor catalog,
    ICodeEditor codes,
    IFilledEntries entries,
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
        return RunAsync(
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
        return RunAsync(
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
        return RunAsync(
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

    private async Task<RepairAnswer> RunAsync(
        DateTimeOffset now,
        bool isAboutTwo,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken)
    {
        if (!isAboutTwo)
        {
            return RepairAnswer.SameTwice;
        }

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
        && await ReadAsync(kept.Id, cancellationToken) is { IsAdded: true }
        && await ReadAsync(id, cancellationToken) is not { IsUntouchedAddition: true }
            ? new AttemptedRepair(RepairAnswer.AddedBeerKept)
            : null;

    private Task<FilledEntry?> ReadAsync(BeerId beer, CancellationToken cancellationToken) =>
        entries.ReadAsync(new EntryId.OfBeer(beer), cancellationToken);
}
