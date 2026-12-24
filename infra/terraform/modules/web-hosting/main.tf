terraform {
  required_providers {
    google-beta = {
      source = "hashicorp/google-beta"
    }
  }
}

variable "project_id" {
  description = "Project where Firebase is turned on."
  type        = string
}

variable "site_id" {
  description = "Name of the site, unique across Firebase."
  type        = string
}

variable "publisher" {
  description = "IAM member that publishes the web app."
  type        = string
}

resource "google_firebase_project" "this" {
  provider = google-beta

  project = var.project_id
}

resource "google_firebase_hosting_site" "this" {
  provider = google-beta

  project = google_firebase_project.this.project
  site_id = var.site_id
}

resource "google_project_iam_member" "publisher" {
  project = var.project_id
  role    = "roles/firebasehosting.admin"
  member  = var.publisher
}

output "host" {
  description = "Host the app is served on."
  value       = "${google_firebase_hosting_site.this.site_id}.web.app"
}
