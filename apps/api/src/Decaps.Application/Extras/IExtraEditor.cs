using Decaps.Domain.Extras;

namespace Decaps.Application.Extras;

public interface IExtraEditor
{
    Task<IReadOnlyList<KnownExtra>> ReadAllByNameAsync(CancellationToken cancellationToken);

    Task<KnownExtra?> FindAsync(ExtraId extra, CancellationToken cancellationToken);

    Task<bool> CorrectAsync(ExtraId extra, ExtraFacts facts, CancellationToken cancellationToken);
}
