mock_provider "google" {}

variables {
  project_id      = "decaps-test"
  billing_account = "000000-000000-000000"
  alert_email     = "someone@example.com"
  host            = "decaps-test.web.app"
  api_name        = "decaps-api"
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
