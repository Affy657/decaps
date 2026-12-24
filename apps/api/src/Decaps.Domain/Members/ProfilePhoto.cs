using Decaps.Domain.Photos;

namespace Decaps.Domain.Members;

public sealed class ProfilePhoto
{
    public const int LongestSide = 640;

    private ProfilePhoto()
    {
    }

    public PhotoName Name { get; private init; }

    public MemberId? MemberId { get; private init; }

    public static ProfilePhoto Of(MemberId member, PhotoName name) => new() { MemberId = member, Name = name };

    public static Photo? Prepare(Photo taken) =>
        Math.Max(taken.Width, taken.Height) <= LongestSide ? taken.WithoutMetadata() : null;
}
