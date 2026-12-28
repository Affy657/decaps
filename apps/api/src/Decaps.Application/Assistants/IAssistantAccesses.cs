using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.Application.Assistants;

public interface IAssistantAccesses
{
    Task<AssistantAccess?> FindAsync(MemberId member, CancellationToken cancellationToken);

    Task<AssistantAccess?> FindByTokenAsync(AssistantSecret token, CancellationToken cancellationToken);

    Task ReplaceAsync(AssistantAccess access, CancellationToken cancellationToken);

    Task<AssistantAccess?> ChangeAsync(
        AssistantSecret presented,
        Func<AssistantAccess, TokenAnswer> change,
        CancellationToken cancellationToken);

    Task ForgetAsync(MemberId member, CancellationToken cancellationToken);
}
