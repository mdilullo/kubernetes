# log_output

Node.js app for exercise 1.1: generates a random string on startup, stores it in memory and prints it every 5 seconds with a timestamp. It answers `pong N` (request counter) on port 3000.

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
kubectl apply -f manifests/
kubectl logs -l app=log_output -f
curl localhost:30080
```

## Clean up

```sh
k3d cluster delete mycluster
```
