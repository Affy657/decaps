using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class SendLoginCode(
    ILoginCodeStore codes,
    PrivateBeta beta,
    IIdentityHasher hasher,
    IInvitation invitations,
    ILoginCodeSender sender,
    TimeProvider time)
{
    private static readonly TimeSpan UninvitedAnswerTime = TimeSpan.FromSeconds(2);

    public async Task<SendLoginCodeResult> ExecuteAsync(LoginCodeRequest request, CancellationToken cancellationToken)
    {
        var isInvited = invitations.Accepts(request.Invitation);
        var digits = LoginDigits.Generate();
        var code = await PrepareAsync(request, digits, cancellationToken);
        var answer = await codes.AddUnlessTooManyAsync(code, cancellationToken);
        var isInvitationUsedUp = answer is LoginCodeAnswer.InvitationUsedUp;
        if (isInvitationUsedUp)
        {
            code = await PrepareAsync(request with { Invitation = null }, digits, cancellationToken);
            answer = await codes.AddUnlessTooManyAsync(code, cancellationToken);
        }

        if (answer is LoginCodeAnswer.TooMany tooMany)
        {
            return new SendLoginCodeResult.TooMany(tooMany.Wait);
        }

        var sending = code.IsEmailed
            ? sender.TrySendAsync(request.Email, digits, request.Language, cancellationToken)
            : Task.FromResult(true);
        if (isInvited && !isInvitationUsedUp)
        {
            return await sending ? new SendLoginCodeResult.Sent(MembersOnly: false) : new SendLoginCodeResult.NotSent();
        }

        await Task.WhenAll(sending, Task.Delay(UninvitedAnswerTime, time, cancellationToken));
        return new SendLoginCodeResult.Sent(MembersOnly: isInvitationUsedUp);
    }

    private async Task<LoginCode> PrepareAsync(
        LoginCodeRequest request,
        LoginDigits digits,
        CancellationToken cancellationToken)
    {
        var email = hasher.Hash(request.Email);
        return LoginCode.Send(
            email,
            hasher.Hash(email, digits),
            time.GetUtcNow(),
            isEmailed: await beta.WelcomesAsync(email, request.Invitation, cancellationToken),
            isInvited: invitations.Accepts(request.Invitation),
            new LoginCodeOrigin(
                request.Screen,
                request.Visitor is { } visitor ? hasher.HashVisitor(visitor) : null));
    }
}
