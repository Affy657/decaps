variable "location" {
  description = "Region of the images, the one of the API that pulls them."
  type        = string
}

variable "writer" {
  description = "IAM member that pushes the images."
  type        = string
}

resource "google_artifact_registry_repository" "this" {
  location      = var.location
  repository_id = "decaps"
  format        = "DOCKER"

  cleanup_policies {
    id     = "keep-the-last-ten"
    action = "KEEP"

    most_recent_versions {
      keep_count = 10
    }
  }

  cleanup_policies {
    id     = "delete-the-others-after-a-month"
    action = "DELETE"

    condition {
      older_than = "2592000s"
      tag_state  = "ANY"
    }
  }
}

resource "google_artifact_registry_repository_iam_member" "writer" {
  location   = google_artifact_registry_repository.this.location
  repository = google_artifact_registry_repository.this.name
  role       = "roles/artifactregistry.writer"
  member     = var.writer
}
