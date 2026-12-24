resource "google_project_iam_member" "deployment_follow_up" {
  project = var.project_id
  role    = "roles/run.viewer"
  member  = module.github_identity.members["deploy"]
}

resource "google_project_iam_member" "infrastructure" {
  for_each = toset([
    "roles/artifactregistry.admin",
    "roles/firebase.viewer",
    "roles/firebasehosting.admin",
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

resource "google_billing_account_iam_member" "infrastructure_budget" {
  billing_account_id = var.billing_account
  role               = "roles/billing.costsManager"
  member             = module.github_identity.members["infrastructure"]
}

resource "google_storage_bucket_iam_member" "infrastructure_state" {
  bucket = var.state_bucket
  role   = "roles/storage.objectAdmin"
  member = module.github_identity.members["infrastructure"]
}
