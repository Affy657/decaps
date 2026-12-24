mock_provider "google" {
  mock_resource "google_service_account" {
    defaults = {
      name   = "projects/decaps-test/serviceAccounts/someone@decaps-test.iam.gserviceaccount.com"
      member = "serviceAccount:someone@decaps-test.iam.gserviceaccount.com"
    }
  }

  mock_resource "google_iam_workload_identity_pool" {
    defaults = {
      name = "projects/1/locations/global/workloadIdentityPools/github"
    }
  }
}

variables {
  repository_id = "42"
  branch        = "master"
  accounts      = { deploy = "Ships", backup = "Saves" }
}

run "trusts_one_branch_of_one_repository" {
  module {
    source = "./modules/github-identity"
  }

  assert {
    condition     = google_iam_workload_identity_pool_provider.github.attribute_condition == "assertion.repository_id == '42' && assertion.ref == 'refs/heads/master'"
    error_message = "Another repository, a fork or another branch never gets in."
  }
}

run "gives_each_account_to_one_workflow" {
  module {
    source = "./modules/github-identity"
  }

  assert {
    condition = {
      for workflow, access in google_service_account_iam_member.workflow : workflow => access.member
      } == {
      deploy = "principalSet://iam.googleapis.com/projects/1/locations/global/workloadIdentityPools/github/attribute.workflow/deploy"
      backup = "principalSet://iam.googleapis.com/projects/1/locations/global/workloadIdentityPools/github/attribute.workflow/backup"
    }
    error_message = "A workflow takes its own account and no other."
  }
}
