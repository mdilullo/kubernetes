# ping_pong

Node.js app for exercise 1.9: responds `pong N` to `GET /pingpong`, increasing an in-memory counter on each request. It prints `Server started in port NNNN` on startup and listens on `PORT` (default 3000).

## Manifests (exercise 1.9)

- `manifests/deployment.yaml`: 2 replicas running `ping_pong:1.0` (resource name `ping-pong`, label `app=ping-pong`).
- `manifests/service.yaml`: ClusterIP service `ping-pong-svc` exposing port 80 to container port 3000.

The Ingress lives in `log_output/manifests/ingress.yaml` (`log-output-ingress`), which routes `/pingpong` to `ping-pong-svc`.

## Manifests (exercise 1.11)

- `GET /pingpong` keeps an in-memory counter and also saves the next value to `/usr/src/app/files/pongs` (override with `FILE`). On startup the counter is restored from that file, so it survives pod restarts.
- `manifests/deployment.yaml`: 1 replica using the PersistentVolumeClaim `dwk-pvc` from `../volumes/volume.yaml`, mounted at `/usr/src/app/files`.
- The volume is pinned to node `k3d-k3s-default-agent-0` (the PV's `nodeAffinity`), which is also where the `log-output` pod lands, so both pods share the same file.

## Manifests (exercise 2.1)

- `GET /pings` returns the number of pongs served so far as plain text, without increasing it. `log_output` calls it inside the cluster at `http://ping-pong-svc/pings`; the Ingress does not route it here.
- `manifests/deployment.yaml`: uses `ping_pong:1.1` and no longer mounts a volume. The counter is only in memory, so it goes back to 0 when the pod restarts.

## Manifests (exercise 2.3)

The Deployment and the Service now run in the `exercises` namespace (`../namespaces/exercises.yaml`), together with `log_output`. See `../log_output/README.md` for the commands to move them from `default`.

## Run locally

```sh
cd ping_pong
docker build -t ping_pong:1.1 .
docker run --rm -p 3000:3000 ping_pong:1.1
curl localhost:3000/pingpong
curl localhost:3000/pings
```

## Deploy to k3d

```sh
k3d image import ping_pong:1.1 -c mycluster
kubectl apply -f ../namespaces/exercises.yaml
kubectl apply -f manifests/
kubectl apply -f ../log_output/manifests/
curl localhost:8081/pingpong
```

## Clean up

```sh
k3d cluster delete mycluster
```
