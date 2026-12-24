terraform {
  required_version = "~> 1.16"

  backend "gcs" {
    prefix = "production"
  }

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "8.12.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "8.12.0"
    }
  }
}

provider "google" {
  project               = var.project_id
  region                = local.region
  billing_project       = var.project_id
  user_project_override = true
}

provider "google-beta" {
  project               = var.project_id
  region                = local.region
  billing_project       = var.project_id
  user_project_override = true
}
