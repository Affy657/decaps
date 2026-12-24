# 0017 All the infrastructure in Terraform

- Status: Accepted
- Date: 2026-12-24

## Context

An infrastructure clicked together by hand cannot be reviewed, cannot be rebuilt, and nobody knows who changed what.

## Decision

A Google Cloud project of its own, separate from Movie Picker, described in `infra/terraform`.

| Module | Content |
|---|---|
| `cloud-run-api` | the API service, its limits, its account |
| `web-hosting` | the Firebase Hosting site |
| `photos` | the public space for photos, the private space for originals |
| `secrets` | the locations of the secrets, never their values |
| `artifact-registry` | the Docker images and their lifetime |
| `github-identity` | GitHub's keyless connection, with one account per use |
| `backups` | the private space of the nightly backups, kept for 30 days |
| `monitoring` | availability, errors, budget |

- **Terraform describes the shape, the pipeline ships the version.** The version number online is never in Terraform. It ships through the REST API of Cloud Run: `gcloud run deploy` names each revision, and Terraform can then no longer change the service, as Movie Picker found out.
- **One account per workflow**, tied to its file, to `master` and to the id of the repository. GitHub environments would do the same, but a free private repository does not have them.
- **We read the plan before applying**, and we apply with a button.
- **The state** is in a private space, with history.
- **By hand, only once**: the Google Cloud project, the Neon database and the values of the secrets.

## Alternatives ruled out

- **`gcloud` scripts**: they create, but do not say what has drifted.
- **Pulumi in C#**: attractive, but Adrien uses Terraform and the Movie Picker modules exist.
- **Neon in Terraform**: the provider is not maintained by HashiCorp, for a single database that does not move.

## Consequences

- The Movie Picker modules are reused in a simpler form.
- A single environment, production. A second one can be created with the same modules if it becomes useful.
- Arrives in stage 3: before that, there is nothing to host. The `photos` module comes with the photos, in stage 4.
- The first setup is done once, by hand, from [infra/README.md](../../infra/README.md).
