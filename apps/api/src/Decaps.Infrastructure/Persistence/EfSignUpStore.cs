using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSignUpStore(DecapsDbContext context) : ISignUpStore
{
    public Task<SignUp?> FindAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token).SingleOrDefaultAsync(cancellationToken);

    public Task AddAsync(SignUp signUp, CancellationToken cancellationToken)
    {
        context.SignUps.Add(signUp);
        return context.SaveChangesAsync(cancellationToken);
    }

    public Task RemoveAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token).ExecuteDeleteAsync(cancellationToken);

    private IQueryable<SignUp> Matching(SessionToken token)
    {
        var hash = token.Hash();
        return context.SignUps.Where(signUp => signUp.TokenHash == hash);
    }
}
