using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class SendLoginCode(
    ILoginCodeStore codes,
    IMemberStore members,
    IAdminList admins,
    IIdentityHasher hasher,
    IInvitationCheck invitations,
    ILoginCodeSender sender,
    TimeProvider time)
{
    private static readonly TimeSpan UninvitedAnswerTime = TimeSpan.FromSeconds(2);

    public async Task<SendLoginCodeResult> ExecuteAsync(LoginCodeRequest request, CancellationToken cancellationToken)
    {
        var email = hasher.Hash(request.Email);
        var isInvited = invitations.Accepts(request.Invitation);
        var isMember = await members.FindByEmailAsync(email, cancellationToken) is not null;
        var isAdmin = admins.Contains(email);
        var digits = LoginDigits.Generate();
        var code = LoginCode.Send(email, hasher.Hash(email, digits), time.GetUtcNow(), isInvited || isMember || isAdmin);
        var wait = await codes.AddUnlessTooManyAsync(code, cancellationToken);
        if (wait > TimeSpan.Zero)
        {
            return new SendLoginCodeResult.TooMany(wait);
        }

        var sending = code.IsEmailed
            ? sender.TrySendAsync(request.Email, digits, request.Language, cancellationToken)
            : Task.FromResult(true);
        if (isInvited)
        {
            return await sending ? new SendLoginCodeResult.Sent() : new SendLoginCodeResult.NotSent();
        }

        await Task.WhenAll(sending, Task.Delay(UninvitedAnswerTime, time, cancellationToken));
        return new SendLoginCodeResult.Sent();
    }
}
