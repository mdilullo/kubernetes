# ping_pong

Node.js app for exercise 1.9: responds `pong N` to `GET /pingpong`, increasing an in-memory counter on each request. It prints `Server started in port NNNN` on startup and listens on `PORT` (default 3000).

## Manifests (exercise 1.9)

- `manifests/deployment.yaml`: 2 replicas running `ping_pong:1.0` (resource name `ping-pong`, label `app=ping-pong`).
- `manifests/service.yaml`: ClusterIP service `ping-pong-svc` exposing port 80 to container port 3000.

The Ingress lives in `log_output/manifests/ingress.yaml` (`log-output-ingress`), which routes `/pingpong` to `ping-pong-svc`.

## Run locally

```sh
cd ping_pong
docker build -t ping_pong:1.0 .
docker run --rm -p 3000:3000 ping_pong:1.0
curl localhost:3000/pingpong
```

## Deploy to k3d

```sh
k3d image import ping_pong:1.0 -c mycluster
kubectl apply -f manifests/
kubectl apply -f ../log_output/manifests/
curl localhost:8081/pingpong
```

## Clean up

```sh
k3d cluster delete mycluster
```
