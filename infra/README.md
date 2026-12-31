# Hosting

| Path | Content |
|---|---|
| `terraform` | everything that Décaps' uses on Google Cloud, see [0017](../docs/adr/0017-infrastructure-in-terraform.md) |
| `backup` | how the database is saved and restored |
| `firebase-hosting.json` | the addresses and the headers of the web app, sent with each version |

**Terraform describes the shape, the deployment ships the version.** No version number, image or secret value is written here.

## Deliver a new version

Run the `Release` workflow. It saves the database while it publishes and builds the last version prepared on `master`, then deploys it and checks the site, see [0035](../docs/adr/0035-adrien-approves-each-version.md).

## Deploy a version again, or go back

Run the `Deploy` workflow with the number of a release, such as `0.2.0`. It refuses a number that has no release, or whose CI is not green.

| Going to a newer version | Going back to an older one |
|---|---|
| 1. the migrations of the database | 1. the web app |
| 2. the API, without traffic, then a check of its version and of the database | 2. the API, with the same check |
| 3. all the traffic to the new API | 3. all the traffic to the old API |
| 4. the web app | The database stays as it is |
| 5. a check of the site, from outside | 4. the same check |

- **The last step reads the site as a visitor would**: the pages, the headers that protect them, the answers of the API, and the version of both. When it turns red, the new version is already online: read what it says, then fix forward or go back. The `Site` workflow runs it alone, at any time. Each version brings its own check, and a version older than the check has none. On a `web.app` address, Firebase replaces our `Strict-Transport-Security` by its own, which lasts longer: the check accepts it.
- What was already built for a number is used again, so going back builds nothing.
- The same number again starts a new revision, which reads the secrets again.
- If an earlier step fails, the version online keeps its traffic. Fix the cause, then run the same number again.
- Between a deployment that failed and the next one, the traffic stays tied to one revision: a change applied by Terraform waits for that next deployment.
- **Do not go back from 0.4.0 to an older version once a member has added a beer that the catalog did not know.** Such a beer has no brand and no color, and version 0.3.0 answers an error for every collection and leaderboard that holds one. Fix forward instead, with a new number. No data is lost either way.

## Save and restore the database

Twice a day, the `Backup` workflow saves the database, restores the file in a throwaway Postgres, and only then keeps it for 30 days in the `PROJECT_ID-backups` bucket. A backup that does not restore turns the workflow red.

Then it starts the `erase-expired` command of the API, which erases for good what a member deleted and the sessions that ended. Nothing is erased without a backup first. GitHub can start it up to eight hours late, so the last backup is at most about twenty hours old.

To go back to a backup:

1. In Neon, create an empty database. A restore refuses a database that already holds tables, so it never writes over data.
2. Download the file from the bucket into `backups` at the root of the repository, which git ignores.
3. Put the address of the empty database in `DATABASE_URI`, in `postgresql://` form, and run `pnpm run database:restore <file>`.
4. Give the new address to `ConnectionStrings__Decaps` and `backup-database-uri`, then run `Deploy` with the version online, so that the API reads it.
5. Run `backup/reader.sql` on the new database, then delete the file from the computer: it holds the data of the members.

**A restore brings back what was erased since the backup**, deleted accounts included. When the old database still answers, compare its `members` with the restored ones before step 4, and delete again the accounts that are only in the backup.

### Neon stopped the database

Past one of the two limits of the free plan, 100 compute hours or 5 GB sent in the month, Neon stops the database until the first of the month. Nothing is lost. The Launch plan starts it again, and needs Adrien's agreement because it is paid by use. A restore elsewhere is not needed.

### The whole Neon project is gone

1. Create the project again as in [step 1 of the setup](#1-create-by-hand), then restore the last backup as above.
2. The reading account does not exist there: run `backup/account.sql` with the new address, then `backup/reader.sql`. The answer is the new value of `backup-database-uri`.
3. Write the identifier of the new project in `database-usage.yml`, and a key of that project in the `NEON_API_KEY` secret.
4. Run `Deploy`, then `Backup`, and see both green.

The members keep their account only if `Auth__EmailHashKey` has not changed.

`pnpm run database:backup` saves the database of `DATABASE_URI` in the same folder, for instance before a risky migration.

## Open the admin again without the phone

A recovery code opens the admin in place of the code of the authenticator app. Without the phone and without these codes, forget the key:

```bash
gcloud run jobs execute decaps-migrate --project=PROJECT_ID --region=europe-west1 --args=forget-admin-keys --wait
```

In the Google Cloud console, the same job has "Execute with overrides", where `forget-admin-keys` replaces the argument. First disconnect the other devices in the settings of the app, then set a new key up at once: until then, a session of the admin is enough to choose the key. This also closes the access of Claude, see [0049](../docs/adr/0049-claude-fills-the-catalog-from-a-chat.md). See [0048](../docs/adr/0048-second-check-for-the-admin.md).

## Alerts

Google Cloud sends them by email, to `TF_VAR_alert_email`, see [0042](../docs/adr/0042-google-watches-the-backup-and-the-database.md) and [0070](../docs/adr/0070-every-way-the-database-stops.md):

| Alert | What it means |
|---|---|
| Does not answer | the API failed from two places for ten minutes |
| Answers with errors | more than five server errors in five minutes |
| Does not reach its database | a member opened the app and the database did not answer. Nothing regular asks it, because that would keep it awake |
| No recent backup | no backup was kept, then followed by its erasure, for a day and a half |
| Uses up the free hours | the database used 70, then 90 of its 100 hours of the month |
| Uses up the free transfer | the database sent 3.5, then 4.5 of its 5 GB of the month |
| No longer measures the hours | the `Database usage` workflow sent nothing for 23 hours, after a first measure |
| Budget | the project spent 0.5 € in the month, then 1 € |

**The hours wait for a key.** Without the `NEON_API_KEY` secret, the `Database usage` workflow does nothing and stays green, and its three alerts stay silent.

## Read an error

An error of the API, of its commands or of the web app arrives in Sentry, with the version that failed. The code of the web app is minified there: to find the line, check out the tag of that version and build it with the same `VITE_SENTRY_DSN` and `vite build --sourcemap`.

Without a DSN, nothing is sent. This is how the app runs on a workstation and in the CI.

## Change something

1. Change the code, run `pnpm run verify infrastructure`, open a pull request.
2. Once it is on `master`, run the `Infrastructure` workflow with `plan` and read what it is about to do.
3. Run it again with `apply`.

**A new secret needs its value first**, because Cloud Run refuses a secret without one. Before step 3, create its place with `pnpm run terraform apply -target=module.secrets`, then type its value as in [step 3 of the setup](#3-create-the-locations-of-the-secrets-then-their-values).

Every Monday the workflow compares Terraform with what is online, and turns red if someone changed something by hand.

## Who can do what

GitHub connects without a key. An account belongs to one workflow file, on `master`, in this repository only.

| Account | Workflow | Rights |
|---|---|---|
| `github-infrastructure` | `infrastructure.yml` | manages the resources described here, and the budget of this project only |
| `github-deploy` | `deploy.yml` | pushes an image, updates the API and its commands, publishes the web app |
| `github-database-usage` | `database-usage.yml` | sends a measure to the alerts, reads nothing |
| `github-backup` | `backup.yml` | reads one secret, adds a file to the backups, cannot read or erase one, starts the erasure that follows |
| `decaps-api` | none, the API runs under it | reads the secrets of the API, adds, reads and erases the photos of the members, and signs the links that open them for an hour, see [0095](../docs/adr/0095-cut-out-the-photos-from-anywhere.md) |

## Set it up, once

Done by the owner of the project, on their own computer, with Docker and `gcloud`. It creates resources and can cost money, so it needs Adrien's agreement.

### 1. Create by hand

- **A Google Cloud project** for Décaps' alone, linked to the billing account.
- **A Neon project** in Frankfurt, on the free plan, with Postgres 18. Fix the size of its compute at 0.25 CU, the smallest: it can then stay awake 400 hours a month, while at the 2 CU of the default setting the free hours can go in 50.
- **The bucket of the Terraform state**, which cannot describe itself:

```bash
gcloud storage buckets create gs://STATE_BUCKET --project=PROJECT_ID --location=europe-west1 --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update gs://STATE_BUCKET --versioning
```

- **Two Sentry projects**, `decaps-api` and `decaps-web`, on the free plan. Each one gives an address, its DSN, which only lets the app send a report: it is not a secret.
- **The terms of Firebase**: open the project once in the [Firebase console](https://console.firebase.google.com) and accept them. The API refuses to turn Firebase on before that.

### 2. Describe the project to Terraform

In `.env` at the root of the repository, which git ignores:

```
TF_VAR_project_id=PROJECT_ID
TF_STATE_BUCKET=STATE_BUCKET
TF_VAR_web_site=SITE_NAME
TF_VAR_sentry_dsn=https://KEY@HOST/NUMBER
TF_VAR_billing_account=000000-000000-000000
TF_VAR_alert_email=someone@example.com
```

`SITE_NAME` gives the address of the app, `https://SITE_NAME.web.app`. It is unique in the world, and different from `PROJECT_ID`, which Firebase takes for the site it creates by itself.

Terraform signs in with a token of the owner, valid for an hour:

```bash
gcloud auth login
gcloud services enable cloudresourcemanager.googleapis.com serviceusage.googleapis.com --project=PROJECT_ID
export GOOGLE_OAUTH_ACCESS_TOKEN="$(gcloud auth print-access-token)"
```

In PowerShell, the last line is `$env:GOOGLE_OAUTH_ACCESS_TOKEN = gcloud auth print-access-token`.

### 3. Create the locations of the secrets, then their values

Cloud Run refuses a secret without a value, so the secrets come first:

```bash
pnpm run terraform init
pnpm run terraform apply -target=module.secrets
```

The values are typed in the [Secret Manager console](https://console.cloud.google.com/security/secret-manager), with "New version". They never go through a file, a chat or a command line:

| Secret | Value |
|---|---|
| `ConnectionStrings__Decaps` | `Host=...;Database=...;Username=...;Password=...;SSL Mode=VerifyFull`, with the direct address of Neon, without `-pooler` and without the quotes that Neon copies around it |
| `Admin__Emails` | the email addresses of the admins, separated by commas. An admin creates their account without the invitation link |
| `Auth__EmailHashKey` | 64 random characters, for example from `openssl rand -hex 32`. **Never change it**: every member would lose their account, and their notifications. Keep a copy in the password manager of Adrien: a backup of the database does not hold it, and gives no account back without it |
| `Auth__Google__ClientSecret` | the secret of the OAuth client, see below |
| `Beta__InvitationCode` | at least 16 random letters and digits. The invitation is `https://SITE_NAME.web.app/?invitation=CODE`, and a new code switches off the old link |
| `Email__ResendApiKey` | a key of Resend that can only send emails, on the account where the domain of `Email:From` in `appsettings.json` is verified |
| `backup-database-uri` | `postgresql://...?sslmode=verify-full&sslrootcert=system`, with a role that only reads |

The OAuth client of `Auth__Google__ClientSecret` is created by hand, because Terraform cannot, in the [Google Auth Platform](https://console.cloud.google.com/auth/overview) of the project:

1. **Branding**: the name of the app and the address of support. The home page and the privacy page of the app, both online: without them, Google refuses to publish. No logo: with one, Google asks to verify the app.
2. **Audience**: external, then "Publish app". In test mode, only the people of a list can sign in.
3. **Clients**: a client of the kind "Web application", whose only redirect address is `https://SITE_NAME.web.app/api/auth/google/return`. Its identifier is not a secret and goes to `Auth:Google:ClientId` in `appsettings.json`.

`backup-database-uri` uses an account that can only read. An account created from the Neon console could also write, so it comes from the SQL editor of Neon, on the database of the app:

1. Once the first version is deployed, run [`backup/account.sql`](backup/account.sql), with `HOST` replaced by the direct address of Neon, and [`backup/reader.sql`](backup/reader.sql).
2. The answer of `account.sql` is the whole value of `backup-database-uri`. Its password is drawn by the database and shown only once.

### 4. Create the rest

```bash
pnpm run terraform apply
pnpm run terraform output
```

A right given to an account takes a minute or two to work. If `apply` stops on a 403, run it again.

### 5. Connect GitHub

In the settings of the repository, under "Secrets and variables", then "Actions":

| Kind | Name | Value |
|---|---|---|
| Variable | `GCP_PROJECT_ID` | the project |
| Variable | `GCP_IDENTITY_PROVIDER` | the `identity_provider` output |
| Variable | `TF_STATE_BUCKET` | the bucket of the state |
| Variable | `WEB_SITE` | the site |
| Variable | `SENTRY_API_DSN` | the DSN of `decaps-api`, the same as in `.env` |
| Variable | `SENTRY_WEB_DSN` | the DSN of `decaps-web`, written into the web app when it is built |
| Secret | `BILLING_ACCOUNT` | the billing account |
| Secret | `ALERT_EMAIL` | the address of the alerts |
| Secret | `NEON_API_KEY` | a key of Neon, written by its GitHub app, see below. Neon has no key that only reads: this one can change the `decaps` project, but neither delete it nor touch the rest of the account, so only `database-usage.yml` uses it |

The GitHub integration of Neon created the key and wrote it here, with a variable `NEON_PROJECT_ID` that nothing reads. The app asks to write code, workflows and settings, so it is installed on this repository only and stays **suspended** in the GitHub settings of Adrien: the key works without it. "Disconnect" in Neon deletes the key, and the measure stops. To replace the key by hand, choose a "Project-scoped" one in the settings of Neon.

Until `GCP_PROJECT_ID` exists, the workflow does nothing.

Under "Environments", create `production` with Adrien as required reviewer, limited to the `master` branch. Turn off "Allow administrators to bypass". "Prevent self-review" stays off, because Claude starts the workflow with the same account.
