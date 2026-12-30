namespace Decaps.Application.Maintenance;

internal sealed class Attempts(CancellationToken cancellationToken)
{
    private readonly List<Exception> _failures = [];

    public async Task TryAsync(Func<Task> attempt)
    {
        try
        {
            await attempt();
        }
        catch (Exception failure) when (!cancellationToken.IsCancellationRequested)
        {
            _failures.Add(failure);
        }
    }

    public void ThrowFailures(string message)
    {
        if (_failures.Count > 0)
        {
            throw new AggregateException(message, _failures);
        }
    }
}
