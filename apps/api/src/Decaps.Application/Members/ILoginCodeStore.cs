using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ILoginCodeStore
{
    Task<LoginCodeAnswer> AddUnlessTooManyAsync(LoginCode code, CancellationToken cancellationToken);

    Task<LoginAttempt?> TakeAttemptAsync(
        EmailHash email,
        ScreenHash? screen,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task<bool> TryUseAsync(LoginCodeId code, DateTimeOffset now, CancellationToken cancellationToken);
}
