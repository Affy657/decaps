locals {
  region               = "europe-west1"
  github_repository_id = "1447569190"
  backup_secret        = "backup-database-uri"
  api_secrets = toset([
    "Admin__Emails",
    "Auth__EmailHashKey",
    "Auth__Google__ClientSecret",
    "Beta__InvitationCode",
    "ConnectionStrings__Decaps",
    "Email__ResendApiKey",
  ])
  api_settings = {
    Photos__Bucket = module.photos.members
    Sentry__Dsn    = var.sentry_dsn
  }
}

resource "google_project_service" "this" {
  for_each = toset([
    "artifactregistry.googleapis.com",
    "billingbudgets.googleapis.com",
    "cloudbilling.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "firebase.googleapis.com",
    "firebasehosting.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "monitoring.googleapis.com",
    "run.googleapis.com",
    "secretmanager.googleapis.com",
    "serviceusage.googleapis.com",
    "storage.googleapis.com",
    "sts.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

resource "google_service_account" "api" {
  account_id   = "decaps-api"
  display_name = "API"
  description  = "Runs the API and its migrations. Reads the secrets of the API and nothing else."

  depends_on = [google_project_service.this]
}

module "github_identity" {
  source = "./modules/github-identity"

  repository_id = local.github_repository_id
  branch        = "master"
  accounts = {
    deploy         = "Ships a version: image, migration, API and web app."
    backup         = "Reads the database with a read-only account and adds a file to the backups."
    infrastructure = "Plans and applies infra/terraform."
    database-usage = "Sends the hours used by the database to the alerts."
  }

  depends_on = [google_project_service.this]
}

module "images" {
  source = "./modules/artifact-registry"

  location = local.region
  writer   = module.github_identity.members["deploy"]

  depends_on = [google_project_service.this]
}

module "secrets" {
  source = "./modules/secrets"

  readers = merge(
    { for name in local.api_secrets : name => google_service_account.api.member },
    { (local.backup_secret) = module.github_identity.members["backup"] },
  )

  depends_on = [google_project_service.this]
}

module "api" {
  source = "./modules/cloud-run-api"

  location        = local.region
  service_account = google_service_account.api
  deployer        = module.github_identity.members["deploy"]
  nightly_runner  = module.github_identity.members["backup"]
  secrets         = local.api_secrets
  settings        = local.api_settings

  depends_on = [module.secrets]
}

module "photos" {
  source = "./modules/photos"

  project_id = var.project_id
  location   = local.region
  api        = google_service_account.api.member

  depends_on = [google_project_service.this]
}

module "web" {
  source = "./modules/web-hosting"

  project_id = var.project_id
  site_id    = var.web_site

  depends_on = [google_project_service.this]
}

module "backups" {
  source = "./modules/backups"

  name     = "${var.project_id}-backups"
  location = local.region
  writer   = module.github_identity.members["backup"]

  depends_on = [google_project_service.this]
}

module "monitoring" {
  source = "./modules/monitoring"

  project_id      = var.project_id
  billing_account = var.billing_account
  alert_email     = var.alert_email
  host            = module.web.host
  api_name        = module.api.name
  erasure_job     = module.api.erasure_job

  depends_on = [google_project_service.this]
}
