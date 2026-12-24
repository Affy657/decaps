using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IGoogleAccounts
{
    Uri SignInAddress(ScreenHash screen, string state);

    Task<GoogleAddress?> ReadAddressAsync(string code, ScreenHash screen, CancellationToken cancellationToken);
}
