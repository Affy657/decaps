mock_provider "google" {}

variables {
  name     = "decaps-test-backups"
  location = "europe-west1"
  writer   = "serviceAccount:github-backup@example.com"
}

run "keeps_the_backups_private_for_a_month" {
  module {
    source = "./modules/backups"
  }

  assert {
    condition     = google_storage_bucket.this.public_access_prevention == "enforced" && google_storage_bucket.this.uniform_bucket_level_access
    error_message = "A backup holds the data of the members: nobody outside reads it."
  }

  assert {
    condition     = google_storage_bucket.this.versioning[0].enabled
    error_message = "A backup erased by mistake can be found again."
  }

  assert {
    condition     = google_storage_bucket.this.logging[0].log_bucket == "decaps-test-backups"
    error_message = "Who reads or erases a backup is written down."
  }

  assert {
    condition     = one(one(google_storage_bucket.this.lifecycle_rule).condition).age == 30
    error_message = "A backup is kept for 30 days."
  }

  assert {
    condition     = google_storage_bucket_iam_member.writer.role == "roles/storage.objectCreator"
    error_message = "The nightly job adds a backup and can neither read nor erase one."
  }
}
