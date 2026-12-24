variable "name" {
  description = "Name of the bucket, unique across Google Cloud."
  type        = string
}

variable "location" {
  description = "Region of the backups."
  type        = string
}

variable "writer" {
  description = "IAM member that adds a backup. It can neither read, replace nor delete one."
  type        = string
}

resource "google_storage_bucket" "this" {
  name                        = var.name
  location                    = var.location
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  versioning {
    enabled = true
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      age = 30
    }
  }
}

resource "google_storage_bucket_iam_member" "writer" {
  bucket = google_storage_bucket.this.name
  role   = "roles/storage.objectCreator"
  member = var.writer
}
