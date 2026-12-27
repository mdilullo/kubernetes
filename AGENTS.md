# AGENTS.md

Repo for the MOOC.fi "DevOps with Kubernetes 2026" course exercises (chapters 2-6).

## Layout

- One folder per app: `log_output/` (ex. 1.1/1.3) and `the_project/` (ex. 1.2/1.4). `todo_backend/` (ex. 2.2) stores the todos of `the_project`, whose Ingress routes `/todos` to it. Each holds a Node.js (ESM) `index.js`, `Dockerfile`, `package.json`, `manifests/`, and its own `README.md`.
- `Resumen/`: Spanish study notes, one markdown file per course page. Docs/comments in this repo are English (see commit "keep docs in English").
- `scripts/check-env.sh`: verifies `git docker kubectl k3d gh` are installed.
- `scripts/release.sh <exercise> <folder>`: the publishing flow, see below.

## Conventions and gotchas

- Kubernetes resource names/labels cannot contain underscores: folder `log_output` deploys as Deployment `log-output`, Service `log-output-svc`, label `app=log-output`.
- Exercise apps (`log_output`, `ping_pong` and later ones) run in the `exercises` namespace (`namespaces/exercises.yaml`): set `metadata.namespace` in every manifest and use `kubectl -n exercises`. The project (`the_project`, `todo_backend`, `the-project-pvc`) runs in the `project` namespace (`namespaces/project.yaml`) in the same way.
- Images are tagged locally like `the_project:1.0` / `log_output:1.0` and must set `imagePullPolicy: IfNotPresent`; load them into k3d with `k3d image import <image> -c <cluster>` before `kubectl apply -f manifests/`.
- Local k3d deploys need the Service's NodePort mapped on the load balancer, e.g. `k3d cluster create mycluster -p 30081:30081@loadbalancer` or `k3d cluster edit <cluster> --port-add 30081:30081@loadbalancer`. `log_output` uses nodePort 30080, `the_project` uses 30081.
- Apps listen on `PORT` (default 3000) and log `Server started in port NNNN` on startup.

## Publishing an exercise

`./scripts/release.sh <exercise> <folder>` (e.g. `./scripts/release.sh 1.4 the_project`):
- Requires committed changes (`git status --porcelain` must be clean) and an authenticated `gh`.
- Tags the current HEAD with the exercise number (e.g. `1.4`), creates a GitHub release, pushes HEAD and the tag, and inserts a link row under `### Chapter N` in root `README.md` (chapter = major version + 1) as a follow-up commit `Exercise <ex>`.
- The root README's exercise links point at `https://github.com/<repo>/tree/<tag>/<folder>` (the release and the exercise folder, as the course requires), not `main`. Do not add a tag that already exists.

## Verification

No test suite or linter. Verify changes by building the image and running/deploying on k3d as shown in each app's `README.md`; run `./scripts/check-env.sh` to confirm tooling first.
