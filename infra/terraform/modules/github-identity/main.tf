variable "repository_id" {
  description = "Numeric id of the GitHub repository. A name can be taken over after a rename, the id cannot."
  type        = string
}

variable "branch" {
  description = "Only branch whose workflows are trusted."
  type        = string
}

variable "accounts" {
  description = "One account per workflow, named after its file, with what it is for."
  type        = map(string)
}

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-actions"
  display_name                       = "GitHub Actions"
  attribute_condition                = "assertion.repository_id == '${var.repository_id}' && assertion.ref == 'refs/heads/${var.branch}'"

  attribute_mapping = {
    "google.subject"     = "assertion.sub"
    "attribute.workflow" = "assertion.workflow_ref.extract('/.github/workflows/{workflow}.yml@refs/heads/${var.branch}')"
  }

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "workflow" {
  for_each = var.accounts

  account_id   = "github-${each.key}"
  display_name = "GitHub Actions, ${each.key}.yml"
  description  = each.value
}

resource "google_service_account_iam_member" "workflow" {
  for_each = google_service_account.workflow

  service_account_id = each.value.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.workflow/${each.key}"
}

output "members" {
  description = "IAM member of each workflow."
  value       = { for workflow, account in google_service_account.workflow : workflow => account.member }
}

output "provider" {
  description = "Provider that the workflows exchange their token with."
  value       = google_iam_workload_identity_pool_provider.github.name
}
