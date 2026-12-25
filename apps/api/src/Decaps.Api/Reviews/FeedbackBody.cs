using Decaps.Domain.Reviews;

namespace Decaps.Api.Reviews;

public sealed record FeedbackBody(FeedbackKind Kind, string Text);
