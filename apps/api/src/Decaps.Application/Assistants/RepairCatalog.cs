using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed class RepairCatalog(
    ICatalogRepairs repairs,
    ICatalogEditor catalog,
    ICodeEditor codes,
    AnnounceApprovals announceApprovals,
    TimeProvider time)
{
    public Task<RepairAnswer> ReplaceCodeAsync(
        NamedBeer beer,
        Gtin misread,
        Gtin right,
        CancellationToken cancellationToken) =>
        misread == right
            ? Task.FromResult(RepairAnswer.SameTwice)
            : RunAsync(
                CatalogRepair.Replace(beer, misread, right, time.GetUtcNow()),
                async cancelled => await CheckAsync(beer, misread, cancelled)
                    ?? AnswerOf(await codes.ReplaceAsync(misread, right, cancelled)),
                cancellationToken);

    public Task<RepairAnswer> MoveCodeAsync(
        Gtin code,
        NamedBeer from,
        NamedBeer to,
        CancellationToken cancellationToken) =>
        from.Id == to.Id
            ? Task.FromResult(RepairAnswer.SameTwice)
            : RunAsync(
                CatalogRepair.Move(code, from, to, time.GetUtcNow()),
                async cancelled => await CheckAsync(from, code, cancelled)
                    ?? await CheckAsync(to, code: null, cancelled)
                    ?? AnswerOf(await codes.MoveAsync(code, to.Id, cancelled)),
                cancellationToken);

    public Task<RepairAnswer> MergeAsync(NamedBeer kept, NamedBeer duplicate, CancellationToken cancellationToken) =>
        kept.Id == duplicate.Id
            ? Task.FromResult(RepairAnswer.SameTwice)
            : RunAsync(
                CatalogRepair.Merge(kept, duplicate, time.GetUtcNow()),
                async cancelled => await CheckAsync(kept, code: null, cancelled)
                    ?? await CheckAsync(duplicate, code: null, cancelled)
                    ?? AnswerOf(await catalog.MergeAsync(kept.Id, duplicate.Id, cancelled)),
                cancellationToken);

    private static RepairAnswer AnswerOf(CatalogChange change) => change switch
    {
        CatalogChange.Done => RepairAnswer.Done,
        CatalogChange.BeerToCheck => RepairAnswer.BeerToCheck,
        CatalogChange.CodeTaken => RepairAnswer.CodeTaken,
        _ => RepairAnswer.NotFound,
    };

    private async Task<RepairAnswer> RunAsync(
        CatalogRepair repair,
        Func<CancellationToken, Task<RepairAnswer>> change,
        CancellationToken cancellationToken)
    {
        var answer = await repairs.RunAsync(repair, change, cancellationToken);
        if (answer == RepairAnswer.Done)
        {
            await announceApprovals.ExecuteAsync(CancellationToken.None);
        }

        return answer;
    }

    private async Task<RepairAnswer?> CheckAsync(NamedBeer named, Gtin? code, CancellationToken cancellationToken)
    {
        if (await catalog.ReadAsync(named.Id, cancellationToken) is not { } known)
        {
            return RepairAnswer.NotFound;
        }

        if (known.Entry.Beer.Name != named.Name)
        {
            return RepairAnswer.WrongName;
        }

        return code is null || known.Codes.Any(held => held.Gtin == code) ? null : RepairAnswer.CodeElsewhere;
    }
}
