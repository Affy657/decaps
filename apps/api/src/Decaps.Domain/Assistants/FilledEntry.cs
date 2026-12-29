namespace Decaps.Domain.Assistants;

public sealed class FilledEntry(EntryId id, EntryContent content, IEnumerable<CatalogFact> facts)
{
    private static readonly CatalogField[] Fields = Enum.GetValues<CatalogField>();

    private readonly List<CatalogFact> _facts = [.. facts];

    public EntryContent Content { get; private set; } = content;

    public IReadOnlyList<CatalogFact> Facts => _facts;

    public bool IsRemoved { get; private set; }

    public bool IsAdded => _facts.Exists(fact => fact is { Field: CatalogField.Name, IsUndone: false });

    public bool IsUntouchedAddition => Array.TrueForAll(Fields, IsFromHere);

    public FactAnswer Fill(CatalogField field, string? value, string? source, DateTimeOffset now)
    {
        if (!FactSource.TryCreate(source, out var kept))
        {
            return FactAnswer.InvalidSource;
        }

        if (Content.Read(field) is not null)
        {
            return FactAnswer.AlreadyKnown;
        }

        if (Content.Fill(field, value ?? string.Empty) is not { } filled || filled.Read(field) is not { } written)
        {
            return FactAnswer.InvalidValue;
        }

        if (_facts.Exists(fact => fact.IsUndone && fact.Field == field && fact.Value == written))
        {
            return FactAnswer.UndoneBefore;
        }

        Content = filled;
        _facts.Add(CatalogFact.Of(id, field, written, kept.Address, now));
        return FactAnswer.Filled;
    }

    public UndoAnswer Undo(FactId undone, DateTimeOffset now)
    {
        if (_facts.Find(fact => fact.Id == undone) is not { } fact)
        {
            return UndoAnswer.NotFound;
        }

        if (fact.IsUndone)
        {
            return UndoAnswer.Undone;
        }

        if (Content.Read(fact.Field) != fact.Value)
        {
            return UndoAnswer.ChangedSince;
        }

        if (fact.Field == CatalogField.Name)
        {
            return Remove();
        }

        Content = Content.Empty(fact.Field);
        fact.Undo(now);
        return UndoAnswer.Undone;
    }

    private UndoAnswer Remove()
    {
        if (Content.KeptBecause is { } answer)
        {
            return answer;
        }

        if (!IsUntouchedAddition)
        {
            return UndoAnswer.ChangedSince;
        }

        IsRemoved = true;
        return UndoAnswer.Undone;
    }

    private bool IsFromHere(CatalogField field) =>
        Content.Read(field) is not { } value
        || _facts.Exists(fact => !fact.IsUndone && fact.Field == field && fact.Value == value);
}
