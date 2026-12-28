mock_provider "google" {
  mock_resource "google_service_account" {
    defaults = {
      name   = "projects/decaps-test/serviceAccounts/someone@decaps-test.iam.gserviceaccount.com"
      member = "serviceAccount:someone@decaps-test.iam.gserviceaccount.com"
    }
  }
}
mock_provider "google-beta" {}

variables {
  project_id      = "decaps-test"
  billing_account = "000000-000000-000000"
  alert_email     = "someone@example.com"
  web_site        = "decaps-test"
  sentry_dsn      = "https://key@errors.example/1"
}

run "gives_every_workflow_its_own_account" {
  assert {
    condition     = toset(keys(module.github_identity.members)) == toset(["deploy", "backup", "infrastructure", "database-usage"])
    error_message = "Each workflow that talks to Google Cloud has one account, named after its file."
  }

  assert {
    condition     = output.web_address == "https://decaps-test.web.app"
    error_message = "The app is served on the address of its Firebase site."
  }
}

run "lets_the_api_read_its_secrets_and_not_the_one_of_the_backup" {
  assert {
    condition     = local.api_secrets == toset(["Admin__Emails", "Auth__EmailHashKey", "Auth__Google__ClientSecret", "Beta__InvitationCode", "ConnectionStrings__Decaps", "Email__ResendApiKey"])
    error_message = "The API reads these secrets, and not the one of the backup."
  }
}

run "lets_the_measure_of_the_database_send_and_nothing_more" {
  assert {
    condition     = google_project_iam_member.database_usage_sends.role == "roles/monitoring.metricWriter"
    error_message = "The workflow that holds the key of Neon sends a number. It reads nothing on Google Cloud."
  }
}

run "keeps_the_billing_account_out_of_reach" {
  assert {
    condition     = google_project_iam_custom_role.budget.permissions == toset(["billing.resourcebudgets.read", "billing.resourcebudgets.write", "resourcemanager.projects.get"])
    error_message = "Terraform manages the budget of this project, and sees nothing of the other projects that the same account pays for."
  }
}

run "refuses_alerts_that_reach_nobody" {
  command = plan

  variables {
    alert_email = ""
  }

  expect_failures = [var.alert_email]
}

run "tells_the_api_where_to_report_its_errors" {
  command = plan

  assert {
    condition     = local.api_settings["Sentry__Dsn"] == var.sentry_dsn
    error_message = "Without this address, an error of the API stays unseen."
  }
}

run "refuses_an_address_that_would_stop_the_api" {
  command = plan

  variables {
    sentry_dsn = "errors.example"
  }

  expect_failures = [var.sentry_dsn]
}
