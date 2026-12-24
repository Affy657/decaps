using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IAdminList
{
    bool Contains(EmailHash email);
}
