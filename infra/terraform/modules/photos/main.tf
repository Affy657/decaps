variable "project_id" {
  description = "Project whose name starts the one of the bucket, unique across Google Cloud."
  type        = string
}

variable "location" {
  description = "Region of the photos, the one of the API that serves them."
  type        = string
}

variable "api" {
  description = "IAM member that adds, reads and erases the photos."
  type        = string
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
}

resource "google_storage_bucket_iam_member" "api" {
  bucket = google_storage_bucket.members.name
  role   = "roles/storage.objectUser"
  member = var.api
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
