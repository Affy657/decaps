using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed class UndoFact(IFilledEntries entries, TimeProvider time)
{
    public async Task<UndoAnswer> ExecuteAsync(FactId fact, CancellationToken cancellationToken) =>
        await entries.FindAsync(fact, cancellationToken) is { } entry
            ? await entries.ChangeAsync<UndoAnswer?>(
                entry,
                filled => filled.Undo(fact, time.GetUtcNow()),
                cancellationToken) ?? UndoAnswer.NotFound
            : UndoAnswer.NotFound;
}
