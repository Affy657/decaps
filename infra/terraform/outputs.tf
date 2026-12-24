output "identity_provider" {
  description = "GitHub variable GCP_IDENTITY_PROVIDER."
  value       = module.github_identity.provider
}

output "web_address" {
  description = "Address of the app."
  value       = "https://${module.web.host}"
}
