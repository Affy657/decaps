using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class TasteProfiles
{
    public static async Task<TasteProfile?> ReadTasteProfileAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken) =>
        TasteProfile.Of(await context.OwnedBeers()
            .Where(collected => collected.BeerId == beer)
            .Select(collected => collected.Taste)
            .ToListAsync(cancellationToken));
}
