using AwesomeAssertions;
using Decaps.Application;

namespace Decaps.UnitTests;

public sealed class AttemptsTests
{
    private int _count;

    [Fact]
    public async Task Tries_again_until_an_answer()
    {
        (await Attempts.UntilAnsweredAsync(() => Task.FromResult(++_count == 3 ? "saved" : null))).Should().Be("saved");
        (await Attempts.UntilAnsweredAsync(() => Task.FromResult<bool?>(++_count == 6 ? false : null))).Should().BeFalse();

        _count.Should().Be(6);
    }

    [Fact]
    public async Task Gives_up_when_no_answer_comes()
    {
        var endless = () => Attempts.UntilAnsweredAsync(() =>
        {
            _count++;
            return Task.FromResult<bool?>(null);
        });

        await endless.Should().ThrowAsync<InvalidOperationException>();

        _count.Should().Be(Attempts.Most);
    }
}
