namespace Decaps.Application;

public sealed record ListPage
{
    public const int Size = 100;

    private const int Last = 1_000;

    private ListPage(int number) => Number = number;

    public static ListPage First { get; } = new(1);

    public int Number { get; }

    public int End => Number * Size;

    public int Start => End - Size;

    public static ListPage Of(int number) => new(Math.Clamp(number, 1, Last));
}
