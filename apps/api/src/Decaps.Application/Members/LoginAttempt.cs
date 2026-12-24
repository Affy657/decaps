using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record LoginAttempt(LoginCodeId Code, string CodeHash, int AttemptsLeft);
