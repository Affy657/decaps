mock_provider "google" {
  mock_resource "google_project_iam_custom_role" {
    defaults = {
      id = "projects/decaps-test/roles/linkSigner"
    }
  }
}

variables {
  project_id = "decaps-test"
  location   = "europe-west1"
  api = {
    name   = "projects/decaps-test/serviceAccounts/decaps-api@example.com"
    member = "serviceAccount:decaps-api@example.com"
  }
}

run "keeps_the_photos_of_the_members_private" {
  module {
    source = "./modules/photos"
  }

  assert {
    condition     = google_storage_bucket.members.public_access_prevention == "enforced" && google_storage_bucket.members.uniform_bucket_level_access
    error_message = "Only the API shows a photo, to the member who took it."
  }

  assert {
    condition     = google_storage_bucket_iam_member.api.role == "roles/storage.objectUser"
    error_message = "The API adds, reads and erases photos. It cannot open the bucket to someone."
  }

  assert {
    condition     = google_storage_bucket.members.logging[0].log_bucket == "decaps-test-member-photos"
    error_message = "Who reads or erases a photo is written down."
  }
}

run "forgets_an_erased_photo_after_a_week" {
  module {
    source = "./modules/photos"
  }

  assert {
    condition     = google_storage_bucket.members.versioning[0].enabled
    error_message = "A photo erased by mistake can be found again."
  }

  assert {
    condition = anytrue([
      for rule in google_storage_bucket.members.lifecycle_rule :
      one(rule.action).type == "Delete" && one(rule.condition).days_since_noncurrent_time == 7
    ])
    error_message = "A member who erases a photo expects it to disappear."
  }

  assert {
    condition     = google_storage_bucket.members.soft_delete_policy[0].retention_duration_seconds == 0
    error_message = "Google keeps no second copy after that week."
  }

  assert {
    condition = alltrue([
      for rule in google_storage_bucket.members.lifecycle_rule :
      one(rule.condition).age == null || contains(["access-logs/", "cut-out-"], try(one(rule.condition).matches_prefix[0], ""))
    ])
    error_message = "A photo that is still used never expires. Only the logs and the files of a cutout do."
  }
}

run "forgets_the_files_of_a_cutout_the_next_day" {
  module {
    source = "./modules/photos"
  }

  assert {
    condition = anytrue([
      for rule in google_storage_bucket.members.lifecycle_rule :
      one(rule.action).type == "Delete" && one(rule.condition).age == 1 && one(rule.condition).matches_prefix == tolist(["cut-out-"])
    ])
    error_message = "The links of a batch and the photos that it sent back serve once."
  }
}

run "signs_links_to_the_photos_and_nothing_else" {
  module {
    source = "./modules/photos"
  }

  assert {
    condition     = google_project_iam_custom_role.link_signer.permissions == toset(["iam.serviceAccounts.signBlob"])
    error_message = "The API signs a link, and asks for no other right on an account."
  }

  assert {
    condition = (
      google_service_account_iam_member.signs_links.service_account_id == var.api.name
      && google_service_account_iam_member.signs_links.member == var.api.member
      && google_service_account_iam_member.signs_links.role == google_project_iam_custom_role.link_signer.id
    )
    error_message = "The API signs in its own name only."
  }
}
