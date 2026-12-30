variable "project_id" {
  description = "Project to watch."
  type        = string
}

variable "billing_account" {
  description = "Billing account that pays for the project."
  type        = string
  sensitive   = true
}

variable "alert_email" {
  description = "Address that receives the alerts."
  type        = string
  sensitive   = true
}

variable "host" {
  description = "Host the app is served on."
  type        = string
}

variable "api_name" {
  description = "Cloud Run service of the API."
  type        = string
}

variable "erasure_job" {
  description = "Cloud Run job that the backup starts once the file is kept. Its success proves that a backup arrived."
  type        = string
}

locals {
  free_database_hours     = 100
  database_hours_warnings = toset(["70", "90"])
  database_hours_filter   = "resource.type = \"global\" AND metric.type = \"${google_monitoring_metric_descriptor.database_hours.type}\""
  free_database_gigabytes = 5
  gigabytes_warnings      = toset(["3.5", "4.5"])
}

data "google_project" "this" {
  project_id = var.project_id
}

resource "google_monitoring_notification_channel" "email" {
  display_name = "Décaps' alerts"
  type         = "email"

  labels = {
    email_address = var.alert_email
  }
}

resource "google_monitoring_uptime_check_config" "api" {
  display_name = "API through the address of the app"
  period       = "300s"
  timeout      = "10s"

  monitored_resource {
    type = "uptime_url"
    labels = {
      project_id = var.project_id
      host       = var.host
    }
  }

  http_check {
    path         = "/api/health"
    port         = 443
    use_ssl      = true
    validate_ssl = true
  }
}

resource "google_monitoring_alert_policy" "unavailable" {
  display_name          = "Décaps' does not answer"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  conditions {
    display_name = "The API fails from two places for ten minutes"

    condition_threshold {
      filter          = "resource.type = \"uptime_url\" AND metric.type = \"monitoring.googleapis.com/uptime_check/check_passed\" AND metric.label.check_id = \"${google_monitoring_uptime_check_config.api.uptime_check_id}\""
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "600s"

      aggregations {
        alignment_period     = "600s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.host"]
      }
    }
  }
}

resource "google_monitoring_alert_policy" "errors" {
  display_name          = "Décaps' answers with errors"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  conditions {
    display_name = "More than five server errors in five minutes"

    condition_threshold {
      filter          = "resource.type = \"cloud_run_revision\" AND resource.label.service_name = \"${var.api_name}\" AND metric.type = \"run.googleapis.com/request_count\" AND metric.label.response_code_class = \"5xx\""
      comparison      = "COMPARISON_GT"
      threshold_value = 5
      duration        = "0s"

      aggregations {
        alignment_period     = "300s"
        per_series_aligner   = "ALIGN_DELTA"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }
}

resource "google_monitoring_alert_policy" "database_unreachable" {
  display_name          = "Décaps' does not reach its database"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  conditions {
    display_name = "A member opened the app and the database did not answer"

    condition_threshold {
      filter          = "resource.type = \"cloud_run_revision\" AND resource.label.service_name = \"${var.api_name}\" AND metric.type = \"run.googleapis.com/request_count\" AND metric.label.response_code = \"503\""
      comparison      = "COMPARISON_GT"
      threshold_value = 0
      duration        = "0s"

      aggregations {
        alignment_period     = "300s"
        per_series_aligner   = "ALIGN_DELTA"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }

  documentation {
    subject = "Décaps': the database does not answer"
    content = <<-EOT
      Each opening of the app asks whether the database answers. This alert waits for an opening, because a regular check would keep the database awake and use up its free hours. The API gives the same answer when it cannot send a sign-in email.

      1. Look whether Neon stopped the database: https://console.neon.tech/app/projects
      2. If a limit of the month is reached, the Launch plan starts it again. It is paid by use, so it needs Adrien's agreement: https://neon.com/pricing
      3. Otherwise read the errors: https://console.cloud.google.com/run/detail/europe-west1/${var.api_name}/logs?project=${var.project_id}
    EOT
  }
}

resource "google_monitoring_alert_policy" "backup_missing" {
  display_name          = "Décaps' has no recent backup"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  conditions {
    display_name = "No backup kept for a day and a half"

    condition_prometheus_query_language {
      query               = "absent_over_time(run_googleapis_com:job_completed_execution_count{monitored_resource=\"cloud_run_job\", job_name=\"${var.erasure_job}\", result=\"succeeded\"}[36h])"
      duration            = "0s"
      evaluation_interval = "300s"
    }
  }

  documentation {
    subject = "Décaps': no backup for a day and a half"
    content = <<-EOT
      The backup did not arrive, or the erasure that follows it failed.

      1. Read the last runs: https://github.com/Affy657/decaps/actions/workflows/backup.yml
      2. Press "Run workflow" there. This alert closes by itself once a backup is kept.

      GitHub turns the scheduled workflows off after 60 days without activity on the repository. The same page has the button that turns them on again.
    EOT
  }
}

resource "google_monitoring_metric_descriptor" "database_hours" {
  type         = "custom.googleapis.com/database/compute_hours"
  display_name = "Compute hours of the database this month"
  description  = "Hours of the free plan of Neon used since the start of the month, sent by database-usage.yml."
  metric_kind  = "GAUGE"
  value_type   = "DOUBLE"
  unit         = "h"
}

resource "google_monitoring_alert_policy" "database_hours" {
  display_name          = "Décaps' uses up the free hours of its database"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  dynamic "conditions" {
    for_each = local.database_hours_warnings

    content {
      display_name = "${conditions.value} hours used, out of ${local.free_database_hours} for the month"

      condition_threshold {
        filter          = local.database_hours_filter
        comparison      = "COMPARISON_GT"
        threshold_value = conditions.value
        duration        = "0s"

        aggregations {
          alignment_period   = "3600s"
          per_series_aligner = "ALIGN_MAX"
        }
      }
    }
  }

  documentation {
    subject = "Décaps': the database nears its monthly limit"
    content = <<-EOT
      At ${local.free_database_hours} hours, Neon stops the database until the first of the month, and the app with it. The database uses 6 hours a day at most, when it never sleeps.

      1. Read what is left: https://console.neon.tech/app/projects
      2. If the month does not fit, the Launch plan of Neon removes the limit. It is paid by the hour, so it needs Adrien's agreement: https://neon.com/pricing
    EOT
  }
}

resource "google_monitoring_metric_descriptor" "database_gigabytes" {
  type         = "custom.googleapis.com/database/sent_gigabytes"
  display_name = "Gigabytes sent by the database this month"
  description  = "Data of the free plan of Neon sent since the start of the month, given by database-usage.yml."
  metric_kind  = "GAUGE"
  value_type   = "DOUBLE"
  unit         = "GBy"
}

resource "google_monitoring_alert_policy" "database_gigabytes" {
  display_name          = "Décaps' uses up the free transfer of its database"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  dynamic "conditions" {
    for_each = local.gigabytes_warnings

    content {
      display_name = "${conditions.value} GB sent, out of ${local.free_database_gigabytes} for the month"

      condition_threshold {
        filter          = "resource.type = \"global\" AND metric.type = \"${google_monitoring_metric_descriptor.database_gigabytes.type}\""
        comparison      = "COMPARISON_GT"
        threshold_value = conditions.value
        duration        = "0s"

        aggregations {
          alignment_period   = "3600s"
          per_series_aligner = "ALIGN_MAX"
        }
      }
    }
  }

  documentation {
    subject = "Décaps': the database nears its monthly transfer"
    content = <<-EOT
      At ${local.free_database_gigabytes} GB sent, Neon stops the database until the first of the month, and the app with it.

      1. Read what is left: https://console.neon.tech/app/projects
      2. If the month does not fit, the Launch plan of Neon removes the limit. It is paid by use, so it needs Adrien's agreement: https://neon.com/pricing
    EOT
  }
}

resource "google_monitoring_alert_policy" "database_hours_unknown" {
  display_name          = "Décaps' no longer measures the hours of its database"
  combiner              = "OR"
  notification_channels = [google_monitoring_notification_channel.email.id]

  conditions {
    display_name = "No measure for 23 hours"

    condition_absent {
      filter   = local.database_hours_filter
      duration = "82800s"

      aggregations {
        alignment_period   = "3600s"
        per_series_aligner = "ALIGN_MAX"
      }
    }
  }

  documentation {
    subject = "Décaps': the hours of the database are no longer measured"
    content = <<-EOT
      Without a measure, nothing warns before Neon stops the database.

      Read the last runs: https://github.com/Affy657/decaps/actions/workflows/database-usage.yml
    EOT
  }
}

resource "google_billing_budget" "this" {
  billing_account = var.billing_account
  display_name    = "Décaps'"

  budget_filter {
    projects = ["projects/${data.google_project.this.number}"]
  }

  amount {
    specified_amount {
      units = "1"
    }
  }

  threshold_rules {
    threshold_percent = 0.5
  }

  threshold_rules {
    threshold_percent = 1
  }

  all_updates_rule {
    monitoring_notification_channels = [google_monitoring_notification_channel.email.id]
  }
}
