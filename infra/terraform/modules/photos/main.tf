variable "project_id" {
  description = "Project whose name starts the one of the bucket, unique across Google Cloud."
  type        = string
}

variable "location" {
  description = "Region of the photos, the one of the API that serves them."
  type        = string
}

variable "api" {
  description = "Service account that adds, reads and erases the photos, and signs the links to them."
  type = object({
    name   = string
    member = string
  })
}

locals {
  members = "${var.project_id}-member-photos"
}

resource "google_storage_bucket" "members" {
  name                        = local.members
  location                    = var.location
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  versioning {
    enabled = true
  }

  soft_delete_policy {
    retention_duration_seconds = 0
  }

  logging {
    log_bucket        = local.members
    log_object_prefix = "access-logs/"
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      days_since_noncurrent_time = 7
    }
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      age            = 30
      matches_prefix = ["access-logs/"]
    }
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      age            = 1
      matches_prefix = ["cut-out-"]
    }
  }
}

resource "google_storage_bucket_iam_member" "api" {
  bucket = google_storage_bucket.members.name
  role   = "roles/storage.objectUser"
  member = var.api.member
}

resource "google_project_iam_custom_role" "link_signer" {
  role_id     = "linkSigner"
  title       = "Signs links to the photos"
  description = "Signs a link that opens one photo for an hour."
  permissions = ["iam.serviceAccounts.signBlob"] # NOSONAR
}

resource "google_service_account_iam_member" "signs_links" {
  service_account_id = var.api.name
  role               = google_project_iam_custom_role.link_signer.id
  member             = var.api.member
}

resource "google_storage_bucket_iam_member" "access_logs" {
  bucket = google_storage_bucket.members.name
  role   = "roles/storage.objectCreator"
  member = "group:cloud-storage-analytics@google.com"
}

output "members" {
  description = "Bucket of the photos of the members."
  value       = google_storage_bucket.members.name
}
