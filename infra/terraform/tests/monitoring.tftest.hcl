mock_provider "google" {}

variables {
  project_id      = "decaps-test"
  billing_account = "000000-000000-000000"
  alert_email     = "someone@example.com"
  host            = "decaps-test.web.app"
  api_name        = "decaps-api"
  erasure_job     = "decaps-erase-expired"
}

run "watches_the_app_without_waking_the_database" {
  module {
    source = "./modules/monitoring"
  }

  assert {
    condition     = google_monitoring_uptime_check_config.api.http_check[0].path == "/api/health"
    error_message = "A regular check of /health/ready would use up the free compute hours of Neon."
  }
}

run "warns_before_one_euro" {
  module {
    source = "./modules/monitoring"
  }

  assert {
    condition     = google_billing_budget.this.amount[0].specified_amount[0].units == "1" && min(google_billing_budget.this.threshold_rules[*].threshold_percent...) < 1
    error_message = "The first warning comes before one euro is spent in a month."
  }
}

run "warns_when_a_night_leaves_no_backup" {
  module {
    source = "./modules/monitoring"
  }

  assert {
    condition = one(google_monitoring_alert_policy.backup_missing.conditions).condition_prometheus_query_language[0].query == join("", [
      "absent_over_time(run_googleapis_com:job_completed_execution_count{",
      "monitored_resource=\"cloud_run_job\", job_name=\"decaps-erase-expired\", result=\"succeeded\"",
      "}[36h])",
    ])
    error_message = "GitHub starts the nightly backup up to eight hours late: 36 hours lets a late one arrive, and no more."
  }
}

run "warns_before_neon_stops_the_database" {
  module {
    source = "./modules/monitoring"
  }

  assert {
    condition = toset([
      for condition in google_monitoring_alert_policy.database_hours.conditions : condition.condition_threshold[0].threshold_value
    ]) == toset([70, 90])
    error_message = "The free plan gives 100 hours a month: the first warning leaves five days, the second one a day and a half."
  }

  assert {
    condition     = one(google_monitoring_alert_policy.database_hours_unknown.conditions).condition_absent[0].duration == "82800s"
    error_message = "A measure that stops is said within a day."
  }

  assert {
    condition = alltrue([
      for policy in [
        google_monitoring_alert_policy.backup_missing,
        google_monitoring_alert_policy.database_hours,
        google_monitoring_alert_policy.database_hours_unknown,
      ] : policy.notification_channels == tolist([google_monitoring_notification_channel.email.id])
    ])
    error_message = "An alert without an address warns nobody."
  }
}
