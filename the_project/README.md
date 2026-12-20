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
- Exposes port 80 inside the cluster to container port 3000, on node port 30081.

## Run locally

```sh
cd the_project
docker build -t the_project:1.0 .
docker run --rm -p 3000:3000 the_project:1.0
```

## Deploy to k3d

```sh
k3d cluster create mycluster -p 30081:30081@loadbalancer
k3d image import the_project:1.0 -c mycluster
kubectl apply -f manifests/
kubectl logs -l app=the-project
curl localhost:30081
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
