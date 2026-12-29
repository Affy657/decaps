namespace Decaps.Application.Assistants;

public sealed class ReadAssistantWork(IFilledEntries entries, ICatalogRepairs repairs)
{
    public async Task<AssistantWork> ExecuteAsync(int count, CancellationToken cancellationToken) => new(
        await entries.ReadLatestAsync(..count, cancellationToken),
        await repairs.ReadLatestAsync(count, cancellationToken));
}
