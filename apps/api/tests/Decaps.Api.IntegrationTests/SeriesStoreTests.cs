using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Application.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class SeriesStoreTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const int AtOnce = 8;

    [Fact]
    public async Task Keeps_a_single_series_of_a_title_whatever_its_accents_and_its_case()
    {
        var beers = await AddBeersAsync(2);
        var name = Guid.CreateVersion7().ToString("N")[^12..];
        string[] titles = [$"Série {name}", $"SERIE {name.ToUpperInvariant()}"];

        var answers = await Task.WhenAll(Enumerable.Range(0, AtOnce).Select(turn =>
            InStoreAsync(store => store.AddAsync(Written(titles[turn % 2], beers), TestContext.Current.CancellationToken))));

        answers.Should().ContainSingle(answer => answer == SeriesChange.Done);
        answers.Where(answer => answer != SeriesChange.Done).Should().AllBeEquivalentTo(SeriesChange.TitleTaken);
    }

    [Fact]
    public async Task Keeps_the_whole_of_one_change_when_several_arrive_together()
    {
        var beers = await AddBeersAsync(AtOnce);
        var series = Written(NewTitle(), beers);
        await InStoreAsync(store => store.AddAsync(series, TestContext.Current.CancellationToken));
        var lists = Enumerable.Range(1, AtOnce - 1).Select(count => beers[^(count + 1)..]).ToList();

        var answers = await Task.WhenAll(lists.Select(list => InStoreAsync(store => store.ReplaceAsync(
            Written(NewTitle(), list, series.Id),
            TestContext.Current.CancellationToken))));

        answers.Should().AllBeEquivalentTo(SeriesChange.Done);
        var kept = await BeersOfAsync(series.Id);
        lists.Should().ContainSingle(list => list.SequenceEqual(kept));
    }

    [Fact]
    public async Task Keeps_both_beers_when_one_is_merged_while_the_series_changes()
    {
        for (var turn = 0; turn < AtOnce; turn++)
        {
            var beers = await AddBeersAsync(3);
            var (duplicate, other, kept) = (beers[0], beers[1], beers[2]);
            var series = Written(NewTitle(), [duplicate, other]);
            await InStoreAsync(store => store.AddAsync(series, TestContext.Current.CancellationToken));

            await Task.WhenAll(
                InStoreAsync(store => store.ReplaceAsync(
                    Written(NewTitle(), [other, duplicate], series.Id),
                    TestContext.Current.CancellationToken)),
                MergeAsync(kept, duplicate));

            (await BeersOfAsync(series.Id)).Should().BeEquivalentTo([kept, other]);
        }
    }

    [Fact]
    public async Task Puts_a_series_written_by_the_previous_version_with_the_themes()
    {
        var id = Guid.CreateVersion7();
        var title = NewTitle();

        await api.InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
            $"INSERT INTO series (id, version, title_french, title_english) VALUES ({id}, 0, {title}, {title})",
            TestContext.Current.CancellationToken));

        (await FindAsync(new SeriesId(id))).Series.Category.Should().Be(SeriesCategory.Theme);
    }

    private static string NewTitle() => $"Série {Guid.CreateVersion7().ToString("N")[^12..]}";

    private static BeerSeries Written(string title, IReadOnlyList<BeerId> beers, SeriesId? id = null) =>
        BeerSeries.Compose(
            id ?? new SeriesId(Guid.CreateVersion7()),
            SeriesCategory.Brand,
            SeriesTitle.Name(title, title)!,
            story: null,
            beers)!;

    private async Task<BeerId[]> AddBeersAsync(int count)
    {
        var beers = new BeerId[count];
        for (var place = 0; place < count; place++)
        {
            beers[place] = await api.AddBeerAsync();
        }

        return beers;
    }

    private async Task<T> InStoreAsync<T>(Func<ISeriesStore, Task<T>> act)
    {
        using var scope = api.CreateScope();
        return await act(scope.ServiceProvider.GetRequiredService<ISeriesStore>());
    }

    private async Task MergeAsync(BeerId kept, BeerId duplicate)
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<ICatalogEditor>()
            .MergeAsync(kept, duplicate, TestContext.Current.CancellationToken);
    }

    private async Task<IEnumerable<BeerId>> BeersOfAsync(SeriesId id) =>
        (await FindAsync(id)).Beers.Select(beer => beer.Beer.Id);

    private async Task<ShownSeries> FindAsync(SeriesId id) =>
        (await InStoreAsync(store => store.ReadAllAsync(TestContext.Current.CancellationToken)))
            .Single(series => series.Shown.Series.Id == id)
            .Shown;
}
