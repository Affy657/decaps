using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfGoogleReturnStore(DecapsDbContext context) : IGoogleReturnStore
{
    public Task AddAsync(GoogleReturn googleReturn, CancellationToken cancellationToken)
    {
        context.GoogleReturns.Add(googleReturn);
        return context.SaveChangesAsync(cancellationToken);
    }

    public async Task<GoogleReturn?> TakeAsync(ReturnCode code, CancellationToken cancellationToken)
    {
        var hash = code.Hash();
        var matching = context.GoogleReturns.Where(received => received.CodeHash == hash);
        var found = await matching.AsNoTracking().SingleOrDefaultAsync(cancellationToken);
        return await matching.ExecuteDeleteAsync(cancellationToken) == 1 ? found : null;
    }
}
