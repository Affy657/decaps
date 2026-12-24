variable "project_id" {
  description = "Google Cloud project of Décaps', created by hand."
  type        = string
}

variable "state_bucket" {
  description = "Bucket that holds the Terraform state, created by hand."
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
