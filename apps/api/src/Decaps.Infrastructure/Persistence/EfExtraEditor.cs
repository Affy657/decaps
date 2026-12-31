using Decaps.Application.Extras;
using Decaps.Domain.Extras;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExtraEditor(DecapsDbContext context) : IExtraEditor
{
    public async Task<IReadOnlyList<KnownExtra>> ReadAllByNameAsync(CancellationToken cancellationToken) =>
        await Describe(context.Extras.OrderBy(extra => extra.Name).ThenBy(extra => extra.Id))
            .ToListAsync(cancellationToken);

    public Task<KnownExtra?> FindAsync(ExtraId extra, CancellationToken cancellationToken) =>
        Describe(context.Extras.Where(known => known.Id == extra)).SingleOrDefaultAsync(cancellationToken);

    public async Task<bool> CorrectAsync(ExtraId extra, ExtraFacts facts, CancellationToken cancellationToken)
    {
        if (await context.Extras.SingleOrDefaultAsync(known => known.Id == extra, cancellationToken) is not { } wrong)
        {
            return false;
        }

        context.Entry(wrong).CurrentValues.SetValues(facts.Correct(wrong));
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }

    private IQueryable<KnownExtra> Describe(IQueryable<Extra> extras) => extras
        .AsNoTracking()
        .Select(extra => new KnownExtra(
            extra,
            context.ExtraCodes
                .Where(code => code.ExtraId == extra.Id)
                .OrderBy(code => code.Gtin)
                .Select(code => code.Gtin)
                .ToList(),
            context.ExtraAdditions.Any(addition =>
                addition.ExtraId == extra.Id && addition.Status == ReviewStatus.ToCheck)));
}
