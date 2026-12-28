namespace Decaps.Api.IntegrationTests.AccessMatrix;

internal static class AccessMatrixDocument
{
    private const string RouteColumn = "Route";
    private const int LinesOfHeader = 2;

    private static readonly string[] People = ["Visitor", "Member", "Suspended", "Author", "Admin"];

    public static IReadOnlyList<AccessMatrixRow> Parse(IEnumerable<string> lines)
    {
        var tables = new List<List<string[]>> { new() };
        foreach (var cells in lines.Select(CellsOf))
        {
            if (cells.Length == 0)
            {
                tables.Add([]);
            }
            else
            {
                tables[^1].Add(cells);
            }
        }

        return [.. tables.SelectMany(RowsOf)];
    }

    private static IEnumerable<AccessMatrixRow> RowsOf(List<string[]> table)
    {
        if (table is not [[RouteColumn, .. var people], ..])
        {
            return [];
        }

        return people.SequenceEqual(People, StringComparer.Ordinal)
            ? table.Skip(LinesOfHeader).Select(RowOf)
            : throw new FormatException($"A table of routes has these columns: {RouteColumn}, {string.Join(", ", People)}.");
    }

    private static AccessMatrixRow RowOf(string[] cells)
    {
        var answers = cells[1..];
        if (answers.Length != People.Length || answers.Contains(string.Empty))
        {
            throw new FormatException($"The row of {cells[0]} needs one answer per person: {string.Join(", ", People)}.");
        }

        return new AccessMatrixRow(cells[0], People.Zip(answers).ToDictionary(StringComparer.Ordinal));
    }

    private static string[] CellsOf(string line) =>
        line.StartsWith('|')
            ? [.. line.Trim().Trim('|').Split('|').Select(cell => cell.Trim().Trim('`'))]
            : [];
}
