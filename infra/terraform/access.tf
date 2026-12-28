resource "google_project_iam_member" "deployment_follow_up" {
  project = var.project_id
  role    = "roles/run.viewer"
  member  = module.github_identity.members["deploy"]
}

resource "google_project_iam_member" "backup_follow_up" {
  project = var.project_id
  role    = "roles/run.viewer"
  member  = module.github_identity.members["backup"]
}

resource "google_project_iam_member" "deployment_publishes" {
  project = var.project_id
  role    = "roles/firebasehosting.admin" # NOSONAR
  member  = module.github_identity.members["deploy"]
}

resource "google_project_iam_member" "database_usage_sends" {
  project = var.project_id
  role    = "roles/monitoring.metricWriter"
  member  = module.github_identity.members["database-usage"]
}

resource "google_project_iam_member" "infrastructure" {
  for_each = toset([
    "roles/artifactregistry.admin",
    "roles/firebase.viewer",
    "roles/firebasehosting.admin",
    "roles/iam.roleAdmin",
    "roles/iam.serviceAccountAdmin",
    "roles/iam.workloadIdentityPoolAdmin",
    "roles/monitoring.editor",
    "roles/resourcemanager.projectIamAdmin",
    "roles/run.admin",
    "roles/secretmanager.admin",
    "roles/serviceusage.serviceUsageAdmin",
    "roles/storage.admin",
  ])

  project = var.project_id
  role    = each.value
  member  = module.github_identity.members["infrastructure"]
}

resource "google_service_account_iam_member" "infrastructure_runs_as_api" {
  service_account_id = google_service_account.api.name
  role               = "roles/iam.serviceAccountUser"
  member             = module.github_identity.members["infrastructure"]
}

resource "google_project_iam_custom_role" "budget" {
  role_id     = "budgetKeeper"
  title       = "Manages the budget of the project"
  description = "Reads and changes the budget of this project, without access to the billing account."
  permissions = [
    "billing.resourcebudgets.read",
    "billing.resourcebudgets.write",
    "resourcemanager.projects.get",
  ]
}

resource "google_project_iam_member" "infrastructure_budget" {
  project = var.project_id
  role    = google_project_iam_custom_role.budget.id
  member  = module.github_identity.members["infrastructure"]
}
