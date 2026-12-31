using Decaps.Application.Notifications;

namespace Decaps.Api.Notifications;

public sealed partial class ApprovalTeller(IServiceScopeFactory scopes, ILogger<ApprovalTeller> logger) : IHostedService
{
    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StopAsync(CancellationToken cancellationToken) =>
        TryAsync(tellApprovals => tellApprovals.TellAllAsync(cancellationToken));

    public Task TellCalmAsync() => TryAsync(tellApprovals => tellApprovals.TellCalmAsync(CancellationToken.None));

    [LoggerMessage(LogLevel.Error, "The approvals could not be told.")]
    private static partial void LogFailure(ILogger logger, Exception failure);

    private async Task TryAsync(Func<TellApprovals, Task> tell)
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            await tell(scope.ServiceProvider.GetRequiredService<TellApprovals>());
        }
        catch (Exception failure)
        {
            LogFailure(logger, failure);
        }
    }
}
