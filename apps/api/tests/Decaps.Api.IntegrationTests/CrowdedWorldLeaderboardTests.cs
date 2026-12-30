using System.Globalization;
using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class CrowdedWorldLeaderboardTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Shows_a_far_member_between_their_neighbors_after_the_first_hundred()
    {
        using var adrien = await api.CreateMemberClientAsync(name: "Adrien");
        BeerId[] beers = [await api.AddBeerAsync(), await api.AddBeerAsync()];
        await api.CollectAsync("Adrien", beers[..1]);
        foreach (var number in Enumerable.Range(0, 104))
        {
            var name = $"{(number < 101 ? "A" : "Z")}{number.ToString("000", CultureInfo.InvariantCulture)}";
            using var crowd = await api.CreateMemberClientAsync(name: name);
            await api.CollectAsync(name, number < 101 ? beers : beers[..1]);
        }

        var places = await adrien.ReadAsync<WorldPlaceResponse[]>("/me/leaderboard/world");

        places.Should().HaveCount(103);
        places[..100].Select(place => place.Place).Should().Equal(Enumerable.Range(1, 100));
        var own = Array.FindIndex(places, place => place.IsYou);
        own.Should().Be(101);
        places[100..].Select(place => place.Place).Should().Equal(
            places[own].Place - 1,
            places[own].Place,
            places[own].Place + 1);
    }
}
