using AwesomeAssertions;
using Decaps.Api.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class SeriesEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _reader = new();

    public async ValueTask InitializeAsync() => _reader = await api.CreateMemberClientAsync();

    public ValueTask DisposeAsync()
    {
        _reader.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Gives_each_series_with_its_beers_in_order()
    {
        var (first, second, third) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());

        var id = await WriteAsync(third, first, second);

        var series = (await FindAsync(id))!;
        series.Category.Should().Be(SeriesCategory.Region);
        series.Title.French.Should().StartWith("Les pas pressées");
        series.Title.English.Should().Be("In no hurry");
        series.Story!.English.Should().Be("They take their time.");
        series.Beers.Select(beer => beer.Id).Should().Equal(third.Value, first.Value, second.Value);
        series.Beers.Should().OnlyContain(beer => beer.Name == "Postiche Lune" && beer.Color == BeerColor.Brown);
    }

    [Fact]
    public async Task Draws_a_beer_in_the_format_that_most_members_have_and_else_in_the_one_of_its_code()
    {
        var (collected, sold, unknown) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        await AddCodeAsync(collected, BeerFormat.Bottle75);
        await AddCodeAsync(sold, BeerFormat.Bottle75);
        await CollectAsNewMemberAsync(collected);

        var id = await WriteAsync(collected, sold, unknown);

        (await FindAsync(id))!.Beers.Select(beer => beer.Format)
            .Should().Equal(BeerFormat.Can50, BeerFormat.Bottle75, null);
    }

    [Fact]
    public async Task Leaves_out_the_beers_that_nobody_checked_and_a_series_that_keeps_fewer_than_two()
    {
        var (known, alsoKnown, toCheck) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.AddNewBeerToCheckAsync(toCheck);

        var mixed = await WriteAsync(toCheck, known, alsoKnown);
        var waiting = await WriteAsync(toCheck, known);

        (await BeersOfAsync(mixed)).Should().Equal(known.Value, alsoKnown.Value);
        (await FindAsync(waiting)).Should().BeNull();
    }

    [Fact]
    public async Task Follows_a_beer_that_is_merged_and_lets_go_of_a_beer_that_is_deleted()
    {
        using var admin = await api.CreateAdminClientAsync();
        var (kept, duplicate, other) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        var deletable = await api.AddBeerAsync();
        var withDuplicate = await WriteAsync(duplicate, other);
        var withBoth = await WriteAsync(kept, other, duplicate, deletable);

        await admin.MergeAsync(kept, duplicate);

        (await BeersOfAsync(withDuplicate)).Should().Equal(kept.Value, other.Value);
        (await BeersOfAsync(withBoth)).Should().Equal(kept.Value, other.Value, deletable.Value);

        using var deleted = await admin.DeleteAsync(
            new Uri($"/admin/beers/{deletable.Value}", UriKind.Relative),
            TestContext.Current.CancellationToken);
        deleted.EnsureSuccessStatusCode();
        (await BeersOfAsync(withBoth)).Should().Equal(kept.Value, other.Value);
    }

    private async Task<IEnumerable<Guid>> BeersOfAsync(SeriesId id) =>
        (await FindAsync(id))!.Beers.Select(beer => beer.Id);

    private async Task<SeriesResponse?> FindAsync(SeriesId id) =>
        (await _reader.ReadAsync<SeriesResponse[]>("/series")).SingleOrDefault(series => series.Id == id.Value);

    private async Task<SeriesId> WriteAsync(params BeerId[] beers)
    {
        var id = new SeriesId(Guid.CreateVersion7());
        var series = BeerSeries.Compose(
            id,
            SeriesCategory.Region,
            SeriesTitle.Name($"Les pas pressées {id.Value.ToString("N")[^12..]}", "In no hurry")!,
            Story.Tell("Elles prennent leur temps.", "They take their time."),
            beers,
            DateTimeOffset.UtcNow)!;
        await api.InDatabaseAsync(context =>
        {
            context.Add(series);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return id;
    }

    private Task<int> AddCodeAsync(BeerId beer, BeerFormat format) => api.InDatabaseAsync(context =>
    {
        context.Add(BeerCode.Of(SampleCodes.Next(), beer, format, volumeCentiliters: null));
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private async Task CollectAsNewMemberAsync(BeerId beer)
    {
        using var member = await api.CreateMemberClientAsync(collected: beer);
    }
}
