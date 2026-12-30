namespace Decaps.Domain.Members;

public readonly record struct EmailAddress
{
    private const int MaximumLength = 254;
    private const string Gmail = "gmail.com";
    private const char TagSeparator = '+';
    private const string Separators = ",;:<>()[]\"\\";

    private static readonly string[] GmailDomains = [Gmail, "googlemail.com"];

    private EmailAddress(string value) => Value = value;

    public string Value { get; }

    public EmailAddress Mailbox
    {
        get
        {
            var at = Value.IndexOf('@', StringComparison.Ordinal);
            var tag = Value.IndexOf(TagSeparator, StringComparison.Ordinal);
            var name = Value[..(tag > 0 && tag < at ? tag : at)];
            return GmailDomains.Contains(Value[(at + 1)..])
                ? InGmail(name.Replace(".", string.Empty, StringComparison.Ordinal))
                : new EmailAddress(name + Value[at..]);
        }
    }

    public static bool TryCreate(string? candidate, out EmailAddress email)
    {
        email = default;
        var trimmed = candidate?.Trim().ToLowerInvariant();
        if (trimmed is not { Length: <= MaximumLength }
            || trimmed.Split('@') is not [{ Length: > 0 }, var domain]
            || !IsDomain(domain)
            || trimmed.Any(IsForbidden))
        {
            return false;
        }

        email = new EmailAddress(trimmed);
        return true;
    }

    public override string ToString() => nameof(EmailAddress);

    private EmailAddress InGmail(string name) => name.Length > 0 ? new EmailAddress($"{name}@{Gmail}") : this;

    private static bool IsDomain(string domain) =>
        domain.Split('.') is { Length: > 1 } labels && labels.All(label => label.Length > 0);

    private static bool IsForbidden(char character) =>
        char.IsWhiteSpace(character)
        || char.IsControl(character)
        || Separators.Contains(character, StringComparison.Ordinal);
}
