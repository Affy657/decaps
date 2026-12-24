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
  state_bucket    = "decaps-test-terraform"
  billing_account = "000000-000000-000000"
  alert_email     = "someone@example.com"
  web_site        = "decaps-test"
}

run "gives_every_workflow_its_own_account" {
  assert {
    condition     = toset(keys(module.github_identity.members)) == toset(["deploy", "backup", "infrastructure"])
    error_message = "Each workflow that talks to Google Cloud has one account, named after its file."
  }

  assert {
    condition     = output.web_address == "https://decaps-test.web.app"
    error_message = "The app is served on the address of its Firebase site."
  }
}

run "refuses_alerts_that_reach_nobody" {
  command = plan

  variables {
    alert_email = ""
  }

  expect_failures = [var.alert_email]
}
