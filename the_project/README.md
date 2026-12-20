# the_project

Node.js web server for exercise 1.2 (and its `deployment.yaml` for exercise 1.4): prints `Server started in port NNNN` on startup and listens on the port given by the `PORT` environment variable (3000 by default). `GET /` serves a simple HTML page (`index.html`), other paths return 404.

## Manifests (exercise 1.4)

`manifests/deployment.yaml` defines the Deployment for the project:

- 1 replica running `the_project:1.0`.
- Environment variable `PORT=3000` on the container.
- Container port 3000 exposed inside the cluster.

## Manifests (exercise 1.6)

`manifests/service.yaml` defines a NodePort Service for the project:

- `the-project-svc` selects pods with label `app=the-project`.
- Exposes port 80 inside the cluster to container port 3000, on node port 30081 (since exercise 1.8 it is a ClusterIP service, see below).

## Manifests (exercise 1.8)

The project is exposed through the Ingress `the-project-ingress` (`manifests/ingress.yaml`) instead of a NodePort:

- `manifests/service.yaml` is now a ClusterIP service (no `nodePort`), reachable only inside the cluster.
- `manifests/ingress.yaml` routes `/` to `the-project-svc` port 80. Traefik publishes it on port 80 of the k3d load balancer (mapped to 8081 in the local cluster).

```sh
k3d cluster create mycluster -p 8081:80@loadbalancer
k3d image import the_project:1.0 -c mycluster
kubectl apply -f manifests/
curl localhost:8081
```

Note: ingress paths from different Ingress resources must not overlap. The `log_output` ingress also claims `/`, so deploy either `the-project` or `log_output` on its own (or delete the other Ingress) until exercise 1.10 routes them by path.

## Run locally

```sh
cd the_project
docker build -t the_project:1.0 .
docker run --rm -p 3000:3000 the_project:1.0
```

## Deploy to k3d

```sh
k3d cluster create mycluster -p 8081:80@loadbalancer
k3d image import the_project:1.0 -c mycluster
kubectl apply -f manifests/
kubectl logs -l app=the-project
curl localhost:8081
```

## Verify in the cluster

```sh
kubectl port-forward deployment/the-project 8080:3000
curl localhost:8080
```

Then open http://localhost:8080 in a browser.

## Clean up

```sh
k3d cluster delete mycluster
```
