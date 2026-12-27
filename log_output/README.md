# log_output

Node.js app for exercise 1.1 (and its declarative manifests for exercise 1.3): generates a random string on startup and prints it every 5 seconds with a timestamp. Since exercise 1.10 it is split into two containers in one pod: `logger/` writes the lines to a shared file and `status/` serves the file over HTTP on port 3000.

## Manifests (exercise 1.3)

The deployment and service are declarative files in `manifests/`:

- `manifests/deployment.yaml`: 2 replicas running `log_output:1.0`.
- `manifests/service.yaml`: NodePort service exposing port 80 to 3000 on node port 30080.

Kubernetes resource names cannot contain underscores, so the Deployment is named `log-output`, the Service `log-output-svc` and the label `app=log-output` (the folder stays `log_output`).

## Manifests (exercise 1.7)

- `GET /status` returns `<timestamp>: <random string>` in plain text (the same random string generated at startup and kept in memory).
- `manifests/ingress.yaml`: Ingress `log-output-ingress` routing `/` to `log-output-svc` port 80, served by the cluster's Traefik ingress controller on port 8081 of the k3d load balancer.

```sh
k3d cluster create mycluster -p 8081:80@loadbalancer
k3d image import log_output:1.0 -c mycluster
kubectl apply -f manifests/
curl localhost:8081/status
```

## Manifests (exercise 1.9)

`log-output-ingress` now also routes `/pingpong` (Prefix) to the `ping-pong-svc` Service (port 80), so the ping-pong application (`ping_pong/`, `ping_pong:1.0`) is served at `http://localhost:8081/pingpong` on the same Ingress:

```sh
docker build -t ping_pong:1.0 ../ping_pong
k3d image import ping_pong:1.0 -c mycluster
kubectl apply -f ../ping_pong/manifests/
kubectl apply -f manifests/
curl localhost:8081/pingpong
```

Traefik routes by path, and `/pingpong` is more specific than `/`, so both apps coexist. Any other Ingress that also claims `/` (for example the `the-project-ingress` or the course material `dwk-material-ingress`) would conflict with this one, so only deploy one `/`-Ingress at a time.

## Manifests (exercise 1.10)

The application is split into two containers in the same pod (1 replica):

- `logger/` (`log_output_logger:1.0`): generates a random string on startup and appends `<timestamp>: <random string>` to `/usr/src/app/files/output.txt` every 5 seconds.
- `status/` (`log_output_status:1.0`): serves the content of that file on every `GET` request (port 3000). `FILE` overrides the path.
- `manifests/deployment.yaml`: both containers share an `emptyDir` volume mounted at `/usr/src/app/files` so they see the same file (this is the "communicating between containers" pattern). `manifests/service.yaml` is now a plain ClusterIP Service since `log-output-ingress` routes `/` to it.

```sh
docker build -t log_output_status:1.0 status
docker build -t log_output_logger:1.0 logger
k3d image import log_output_status:1.0 log_output_logger:1.0 -c mycluster
kubectl apply -f manifests/
curl localhost:8081/
```

## Manifests (exercise 1.11)

- Both containers now mount the PersistentVolumeClaim `dwk-pvc` (`../volumes/volume.yaml`) at `/usr/src/app/files` instead of an `emptyDir`, so the volume persists across pod restarts and is shared with the `ping-pong` pod (written at `/usr/src/app/files/pongs`).
- `GET /` returns the logged lines followed by `Ping / Pongs: N` (read from `PONGS_FILE`, default `/usr/src/app/files/pongs`; `0` if missing).
- The PV is pinned to node `k3d-k3s-default-agent-0` via `nodeAffinity`, so the scheduler puts this pod and the `ping-pong` pod on the same node.

```sh
kubectl apply -f volumes/
kubectl apply -f ping_pong/manifests/ -f log_output/manifests/
curl localhost:8081/pingpong && curl localhost:8081/
```

## Manifests (exercise 2.1)

- `status/` (`log_output_status:1.1`) gets the number of pongs over HTTP from the ping-pong application (`PINGS_URL`, default `http://ping-pong-svc/pings`) instead of reading a shared file. If ping-pong does not answer, it logs the error and shows `Ping / Pongs: unavailable`.
- `GET /` returns only the latest logged line followed by the number of pongs.
- `manifests/deployment.yaml`: the PersistentVolumeClaim shared with `ping-pong` is gone. `logger` and `status` still share a file, now through a pod-local `emptyDir`.

From the repository root:

```sh
docker build -t log_output_status:1.1 log_output/status
docker build -t log_output_logger:1.0 log_output/logger
docker build -t ping_pong:1.1 ping_pong
k3d image import log_output_status:1.1 log_output_logger:1.0 ping_pong:1.1 -c <cluster>
kubectl apply -f ping_pong/manifests/ -f log_output/manifests/
curl localhost:8081/pingpong && curl localhost:8081/
```

```
2026-05-18T12:15:17.705Z: 1f0c9a7be2d34586.
Ping / Pongs: 1
```

## Manifests (exercise 2.3)

This application and `ping_pong` now run in the `exercises` namespace (`../namespaces/exercises.yaml`), set with `metadata.namespace` in every manifest. The Ingress is in the same namespace because it can only route to Services of its own namespace. `http://ping-pong-svc/pings` still works, since short Service names resolve inside the namespace of the pod.

From the repository root (the first command removes the old copies from `default`):

```sh
kubectl delete deployment/log-output service/log-output-svc ingress/log-output-ingress deployment/ping-pong service/ping-pong-svc -n default --ignore-not-found
kubectl apply -f namespaces/exercises.yaml
kubectl apply -f ping_pong/manifests/ -f log_output/manifests/
kubectl get all,ingress -n exercises
curl localhost:8081/pingpong && curl localhost:8081/
```

`the-project-ingress` also claims `/`, even from another namespace, so delete it before deploying this one.

## Run locally

```sh
cd log_output
docker build -t log_output:1.0 .
docker run --rm -p 3000:3000 log_output:1.0
```

## Deploy to k3d

```sh
k3d cluster create mycluster -p 30080:30080@loadbalancer
k3d image import log_output:1.0 -c mycluster
kubectl apply -f ../namespaces/exercises.yaml
kubectl apply -f manifests/
kubectl logs -n exercises -l app=log-output -f
curl localhost:30080
```

## Restart and follow logs (exercise 1.3)

```sh
kubectl rollout restart -n exercises deployment/log-output
kubectl rollout status -n exercises deployment/log-output
kubectl logs -n exercises -l app=log-output -f --prefix
```

## Clean up

```sh
k3d cluster delete mycluster
```
