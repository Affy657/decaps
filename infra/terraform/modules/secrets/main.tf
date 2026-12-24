variable "readers" {
  description = "The only IAM member that reads each secret, by name of secret. The values are added by hand, never here."
  type        = map(string)
}

resource "google_secret_manager_secret" "this" {
  for_each = var.readers

  secret_id           = each.key
  deletion_protection = true

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_iam_member" "reader" {
  for_each = var.readers

  secret_id = google_secret_manager_secret.this[each.key].id
  role      = "roles/secretmanager.secretAccessor"
  member    = each.value
}
