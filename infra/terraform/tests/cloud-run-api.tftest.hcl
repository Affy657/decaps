mock_provider "google" {
  mock_resource "google_project_iam_custom_role" {
    defaults = {
      id = "projects/decaps-test/roles/apiDeployer"
    }
  }
}

variables {
  location        = "europe-west1"
  service_account = { email = "decaps-api@decaps-test.iam.gserviceaccount.com", name = "projects/decaps-test/serviceAccounts/decaps-api@decaps-test.iam.gserviceaccount.com" }
  deployer        = "serviceAccount:github-deploy@example.com"
  secrets         = ["ConnectionStrings__Decaps"]
  nightly_runner  = "serviceAccount:github-backup@example.com"
  settings        = { Photos__Bucket = "decaps-test-member-photos" }
}

run "keeps_the_api_within_the_free_quota" {
  module {
    source = "./modules/cloud-run-api"
  }

  assert {
    condition     = google_cloud_run_v2_service.this.template[0].scaling[0].max_instance_count == 2
    error_message = "Two instances at most: the free quota is shared with the other projects of the billing account."
  }

  assert {
    condition     = try(google_cloud_run_v2_service.this.template[0].scaling[0].min_instance_count, null) == null
    error_message = "No instance stays up without a request, since it would be billed."
  }

  assert {
    condition     = google_cloud_run_v2_service.this.template[0].containers[0].resources[0].cpu_idle
    error_message = "The processor is billed during the requests only."
  }
}

run "never_wakes_the_database_to_start" {
  module {
    source = "./modules/cloud-run-api"
  }

  assert {
    condition     = google_cloud_run_v2_service.this.template[0].containers[0].startup_probe[0].http_get[0].path == "/health"
    error_message = "The startup probe stays away from /health/ready, which wakes Neon."
  }
}

run "gives_the_same_environment_to_the_api_and_its_commands" {
  module {
    source = "./modules/cloud-run-api"
  }

  assert {
    condition = alltrue([
      for command in google_cloud_run_v2_job.command :
      [for env in command.template[0].template[0].containers[0].env : env.name] ==
      [for env in google_cloud_run_v2_service.this.template[0].containers[0].env : env.name]
    ])
    error_message = "A command starts like the API, with the same database."
  }

  assert {
    condition = anytrue([
      for env in google_cloud_run_v2_service.this.template[0].containers[0].env :
      env.name == "Photos__Bucket" && env.value == "decaps-test-member-photos"
    ])
    error_message = "The API refuses to start without its settings."
  }

  assert {
    condition = alltrue([
      for env in google_cloud_run_v2_service.this.template[0].containers[0].env :
      length(env.value_source) == 1 if contains(var.secrets, env.name)
    ])
    error_message = "A secret comes from Secret Manager, never from a value written here."
  }
}

run "lets_the_deployment_ship_and_nothing_more" {
  module {
    source = "./modules/cloud-run-api"
  }

  assert {
    condition = google_project_iam_custom_role.deployer.permissions == toset([
      "run.jobs.get", "run.jobs.run", "run.jobs.update", "run.services.get", "run.services.update",
    ])
    error_message = "The deployment updates the API and its commands. It cannot erase them or open them to someone."
  }

  assert {
    condition = alltrue([
      for access in concat([google_cloud_run_v2_service_iam_member.deployer], values(google_cloud_run_v2_job_iam_member.deployer)) :
      access.role == google_project_iam_custom_role.deployer.id
    ])
    error_message = "The deployment has no other right on Cloud Run."
  }
}

run "erases_what_expired_every_night" {
  module {
    source = "./modules/cloud-run-api"
  }

  assert {
    condition = alltrue([
      for name, command in google_cloud_run_v2_job.command :
      command.name == "decaps-${name}" && command.template[0].template[0].containers[0].args == tolist([name])
    ])
    error_message = "Without the exact command, the image starts the API and never stops."
  }

  assert {
    condition = (
      google_cloud_run_v2_job_iam_member.nightly_runner.name == "decaps-erase-expired" &&
      google_cloud_run_v2_job_iam_member.nightly_runner.role == "roles/run.invoker"
    )
    error_message = "The nightly workflow starts the erasure. It cannot change it, nor start the migrations."
  }
}
