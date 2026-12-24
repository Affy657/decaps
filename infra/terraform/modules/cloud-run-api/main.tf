variable "location" {
  description = "Region of the API."
  type        = string
}

variable "service_account" {
  description = "Account the API and its migrations run under."
  type        = object({ email = string, name = string })
}

variable "deployer" {
  description = "IAM member that ships the versions."
  type        = string
}

variable "secrets" {
  description = "Secrets given to the API, each in the variable of the same name."
  type        = set(string)
}

variable "settings" {
  description = "Values given to the API as they are, by name of variable. Nothing secret."
  type        = map(string)
}

locals {
  image_before_the_first_deployment = "us-docker.pkg.dev/cloudrun/container/hello"
}

resource "google_cloud_run_v2_service" "this" {
  name                = "decaps-api"
  location            = var.location
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = true

  template {
    service_account = var.service_account.email
    timeout         = "60s"

    scaling {
      max_instance_count = 2
    }

    containers {
      image = local.image_before_the_first_deployment

      ports {
        container_port = 8080
      }

      resources {
        cpu_idle          = true
        startup_cpu_boost = true
        limits = {
          cpu    = "1000m"
          memory = "512Mi"
        }
      }

      startup_probe {
        period_seconds    = 1
        failure_threshold = 60

        http_get {
          path = "/health"
        }
      }

      dynamic "env" {
        for_each = var.secrets

        content {
          name = env.value

          value_source {
            secret_key_ref {
              secret  = env.value
              version = "latest"
            }
          }
        }
      }

      dynamic "env" {
        for_each = var.settings

        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [
      client,
      client_version,
      template[0].containers[0].image,
      traffic,
    ]
  }
}

resource "google_cloud_run_v2_service_iam_member" "public" {
  name     = google_cloud_run_v2_service.this.name
  location = var.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_v2_job" "migrate" {
  name                = "decaps-migrate"
  location            = var.location
  deletion_protection = true

  template {
    template {
      service_account = var.service_account.email
      max_retries     = 0
      timeout         = "600s"

      containers {
        image = local.image_before_the_first_deployment
        args  = ["migrate"]

        dynamic "env" {
          for_each = var.secrets

          content {
            name = env.value

            value_source {
              secret_key_ref {
                secret  = env.value
                version = "latest"
              }
            }
          }
        }

        dynamic "env" {
          for_each = var.settings

          content {
            name  = env.key
            value = env.value
          }
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [
      client,
      client_version,
      template[0].template[0].containers[0].image,
    ]
  }
}

resource "google_project_iam_custom_role" "deployer" {
  role_id     = "apiDeployer"
  title       = "Ships the versions of the API"
  description = "Updates the API and its migration job, and runs that job."
  permissions = [
    "run.jobs.get",
    "run.jobs.run",
    "run.jobs.update",
    "run.services.get",
    "run.services.update",
  ]
}

resource "google_cloud_run_v2_service_iam_member" "deployer" {
  name     = google_cloud_run_v2_service.this.name
  location = var.location
  role     = google_project_iam_custom_role.deployer.id
  member   = var.deployer
}

resource "google_cloud_run_v2_job_iam_member" "deployer" {
  name     = google_cloud_run_v2_job.migrate.name
  location = var.location
  role     = google_project_iam_custom_role.deployer.id
  member   = var.deployer
}

resource "google_service_account_iam_member" "deployer" {
  service_account_id = var.service_account.name
  role               = "roles/iam.serviceAccountUser"
  member             = var.deployer
}

output "name" {
  description = "Name of the service."
  value       = google_cloud_run_v2_service.this.name
}
