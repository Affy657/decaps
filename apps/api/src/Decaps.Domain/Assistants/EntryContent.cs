using Decaps.Domain.Beers;

namespace Decaps.Domain.Assistants;

public abstract record EntryContent
{
    private const char BetweenLanguages = '\n';

    public abstract UndoAnswer? KeptBecause { get; }

    public abstract string? Read(CatalogField field);

    public abstract EntryContent? Fill(CatalogField field, string value);

    public abstract EntryContent Empty(CatalogField field);

    public static string Join(string french, string english) => $"{french}{BetweenLanguages}{english}";

    public static Story? ReadStory(string value) =>
        value.Split(BetweenLanguages) is [var french, var english] ? Story.Tell(french, english) : null;

    protected static string? Write(Story? story) =>
        story is null ? null : Join(story.French.Value, story.English.Value);
}
