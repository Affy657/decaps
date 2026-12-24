using Decaps.Application.Maintenance;
using Decaps.Domain.Additions;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExpiredData(DecapsDbContext context) : IExpiredData
{
    public Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.Sessions.Where(session => session.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.SignUps.Where(signUp => signUp.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.GoogleReturns.Where(received => received.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
        context.LoginCodes.Where(code => code.SentAt <= sentUntil).ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<PhotoName>> ReadRejectedPhotosAsync(CancellationToken cancellationToken)
    {
        var photos = await context.Additions
            .Where(addition => addition.Status == ReviewStatus.Rejected && addition.Photo != null)
            .Select(addition => addition.Photo)
            .ToListAsync(cancellationToken);
        return [.. photos.OfType<PhotoName>()];
    }

    public Task ForgetPhotoAsync(PhotoName photo, CancellationToken cancellationToken) =>
        context.Additions
            .Where(addition => addition.Photo == photo)
            .ExecuteUpdateAsync(change => change.SetProperty(addition => addition.Photo, (PhotoName?)null), cancellationToken);

    public async Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(
        DateTimeOffset until,
        CancellationToken cancellationToken) =>
        await context.CollectedBeers
            .Where(collected => collected.Formats.Any(format => format.RemovedAt <= until))
            .Select(collected => new RemovedBeer(collected.MemberId, collected.BeerId))
            .ToListAsync(cancellationToken);
}
