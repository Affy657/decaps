variable "project_id" {
  description = "Google Cloud project of Décaps', created by hand."
  type        = string
}

variable "billing_account" {
  description = "Billing account that pays for the project, where the budget alert lives."
  type        = string
  sensitive   = true
}

variable "alert_email" {
  description = "Address that receives the alerts."
  type        = string
  sensitive   = true

  validation {
    condition     = can(regex("^[^@[:space:]]+@[^@[:space:]]+$", var.alert_email))
    error_message = "alert_email must be an email address."
  }
}

variable "web_site" {
  description = "Firebase Hosting site, which gives the address https://<web_site>.web.app."
  type        = string
}

variable "sentry_dsn" {
  description = "Address where the API reports its errors, given by Sentry. It lets anyone send a report, and nobody read one."
  type        = string

  validation {
    condition     = can(regex("^https://[^@/]+@[^@/]+/[0-9]+$", var.sentry_dsn))
    error_message = "The address of Sentry looks like https://key@host/number. The API refuses to start with another one."
  }
}
