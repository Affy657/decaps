using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IGoogleReturnStore
{
    Task AddAsync(GoogleReturn googleReturn, CancellationToken cancellationToken);

    Task<GoogleReturn?> TakeAsync(ReturnCode code, CancellationToken cancellationToken);
}
