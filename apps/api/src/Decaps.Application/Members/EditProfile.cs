using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class EditProfile(IMemberStore members)
{
    public async Task<EditProfileResult> ExecuteAsync(
        MemberId member,
        ProfileChanges changes,
        CancellationToken cancellationToken)
    {
        if (changes.Username is { IsReserved: true } wanted
            && (await members.ReadAsync(member, cancellationToken)).Username != wanted)
        {
            return new EditProfileResult.UsernameTaken();
        }

        return await members.TryEditAsync(member, changes, cancellationToken) is { } edited
            ? new EditProfileResult.Edited(edited)
            : new EditProfileResult.UsernameTaken();
    }
}
