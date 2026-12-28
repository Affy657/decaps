using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryAssistantAccesses : IAssistantAccesses
{
    public List<AssistantAccess> All { get; } = [];

    public Task<AssistantAccess?> FindAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(All.Find(access => access.MemberId == member));

    public Task<AssistantAccess?> FindByTokenAsync(AssistantSecret token, CancellationToken cancellationToken) =>
        Task.FromResult(All.Find(access => access.AccessTokenHash == token.Hash()));

    public Task ReplaceAsync(AssistantAccess access, CancellationToken cancellationToken)
    {
        All.RemoveAll(known => known.MemberId == access.MemberId);
        All.Add(access);
        return Task.CompletedTask;
    }

    public Task<AssistantAccess?> ChangeAsync(
        AssistantSecret presented,
        Func<AssistantAccess, TokenAnswer> change,
        CancellationToken cancellationToken)
    {
        var hash = presented.Hash();
        var access = All.Find(known =>
            known.CodeHash == hash || known.RefreshTokenHash == hash || known.UsedRefreshTokenHash == hash);
        var answer = access is null ? TokenAnswer.Refused : change(access);
        if (answer == TokenAnswer.Stolen)
        {
            All.Remove(access!);
        }

        return Task.FromResult(answer == TokenAnswer.Given ? access : null);
    }

    public Task ForgetAsync(MemberId member, CancellationToken cancellationToken)
    {
        All.RemoveAll(known => known.MemberId == member);
        return Task.CompletedTask;
    }
}
