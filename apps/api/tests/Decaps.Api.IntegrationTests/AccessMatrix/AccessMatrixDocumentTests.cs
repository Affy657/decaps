using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests.AccessMatrix;

public sealed class AccessMatrixDocumentTests
{
    private const string Header = "| Route | Visitor | Member | Suspended | Author | Admin |";
    private const string Separator = "|---|:---:|---|---|---|---|";

    [Fact]
    public void Reads_the_answer_written_for_each_person()
    {
        var rows = AccessMatrixDocument.Parse([Header, Separator, "| `GET /me` | 401 | yes | yes | 403 | 404 |"]);

        var row = rows.Should().ContainSingle().Subject;
        row.Route.Should().Be("GET /me");
        row.Answers.Should().BeEquivalentTo(new Dictionary<string, string>
        {
            ["Visitor"] = "401",
            ["Member"] = "yes",
            ["Suspended"] = "yes",
            ["Author"] = "403",
            ["Admin"] = "404",
        });
    }

    [Fact]
    public void Reads_every_table_of_routes()
    {
        var rows = AccessMatrixDocument.Parse(
        [
            "## Public",
            Header,
            Separator,
            "| `GET /health` | yes | yes | yes | yes | yes |",
            string.Empty,
            "## Account",
            Header,
            Separator,
            "| `GET /me` | 401 | yes | yes | yes | yes |",
        ]);

        rows.Select(row => row.Route).Should().Equal("GET /health", "GET /me");
    }

    [Fact]
    public void Leaves_the_other_tables_out()
    {
        var rows = AccessMatrixDocument.Parse(["| Cell | Meaning |", "|---|---|", "| `yes` | Allowed |"]);

        rows.Should().BeEmpty();
    }

    [Theory]
    [InlineData("| `GET /me` | 401 | yes | yes | yes |")]
    [InlineData("| `GET /me` | 401 | yes | yes | yes | yes | yes |")]
    [InlineData("| `GET /me` | 401 | yes |  | yes | yes |")]
    public void Refuses_a_row_without_one_answer_per_person(string row)
    {
        var parse = () => AccessMatrixDocument.Parse([Header, Separator, row]);

        parse.Should().Throw<FormatException>().WithMessage("*GET /me*");
    }

    [Fact]
    public void Refuses_a_table_of_routes_that_forgets_a_person()
    {
        var parse = () => AccessMatrixDocument.Parse(["| Route | Visitor | Member | Author |", "|---|---|---|---|"]);

        parse.Should().Throw<FormatException>().WithMessage("*Admin*");
    }
}
