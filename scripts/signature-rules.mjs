const SHORT_SHA_LENGTH = 7

export function findUnverifiedCommits(commits) {
  return commits
    .filter(({ commit }) => !commit.verification.verified)
    .map(({ sha, commit }) => `${sha.slice(0, SHORT_SHA_LENGTH)}: ${commit.verification.reason}`)
}
