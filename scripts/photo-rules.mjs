const BATCH = /^data\/[\w-]+$/
const SECRETS = ['ConnectionStrings__Decaps', 'Auth__EmailHashKey']

function readProject({ read }) {
  if (read('gcloud auth application-default print-access-token') === null) {
    throw new Error('Google does not know you yet: gcloud auth application-default login')
  }
  const project = read('gcloud config get project')
  if (!project) throw new Error('gcloud has no project: gcloud config set project <project>')
  return project
}

function readSecret(name, project, { read }) {
  const value = read(`gcloud secrets versions access latest --secret=${name} --project=${project}`)
  if (!value) throw new Error(`Google does not give ${name}. Sign in again: gcloud auth login`)
  return value
}

export function preparePhotos(batch, computer) {
  if (!BATCH.test(batch ?? '')) throw new Error('Usage: pnpm run photos data/<batch>')
  const project = readProject(computer)
  const settings = {
    ...Object.fromEntries(SECRETS.map((name) => [name, readSecret(name, project, computer)])),
    Photos__Bucket: `${project}-member-photos`,
  }
  const fetch = `dotnet run --no-launch-profile --project apps/api/src/Decaps.Seed -- fetch ${batch}`
  if (!computer.run(fetch, settings)) throw new Error('Stopped: the queue did not download')
  const cut = `uv run --locked --directory tools/cut-out python -m cut_out ../../${batch}`
  if (!computer.run(cut, {})) throw new Error('Stopped: the cutout failed')
}
