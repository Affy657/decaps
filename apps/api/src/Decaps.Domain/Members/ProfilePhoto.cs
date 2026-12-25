using Decaps.Domain.Photos;

namespace Decaps.Domain.Members;

public sealed class ProfilePhoto
{
    public const int LongestSide = 640;

    private ProfilePhoto()
    {
    }

    public PhotoName Name { get; private init; }

    public MemberId? MemberId { get; }

    public DateTimeOffset? AnnouncedAt { get; private set; }

    public static ProfilePhoto Announce(PhotoName name, DateTimeOffset now) => new() { Name = name, AnnouncedAt = now };

    public static Photo? Prepare(Photo taken) =>
        Math.Max(taken.Width, taken.Height) <= LongestSide ? taken.WithoutMetadata() : null;

    internal void EndAnnouncement() => AnnouncedAt = null;
}
