# the_project

Node.js web server for exercise 1.2 (and its `deployment.yaml` for exercise 1.4): prints `Server started in port NNNN` on startup and listens on the port given by the `PORT` environment variable (3000 by default). `GET /` serves a simple HTML page (`index.html`) with an image (`/image`), other paths return 404.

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

## Manifests (exercise 1.12)

The project shows a random image from Lorem Picsum and caches it on a persistent volume.

- `index.html`: adds `<img src="/image">`.
- `GET /image`: serves the cached JPEG. If the cache is older than 10 minutes (`IMAGE_TTL_MS`, default 600000), the stale image is served once and a new one is fetched in the background; the next request gets the new image. On first start (no cache) the image is fetched before responding. Cache files: `CACHE_DIR/image.jpg` and `CACHE_DIR/image.json` (fetch timestamp).
- `manifests/deployment.yaml`: mounts the PersistentVolumeClaim `the-project-pvc` (`../volumes/the-project-pvc.yaml`) at `/usr/src/app/cache`, so the image survives pod restarts/crashes without calling the API again.
- `../volumes/the-project-pv.yaml`: the PV (`hostPath`, pinned to `k3d-k3s-default-agent-0`).

```sh
kubectl apply -f volumes/
kubectl apply -f the_project/manifests/
curl -o img.jpg localhost:8081/image
```

Note: `the-project-ingress` claims `/`, so don't deploy it alongside `log-output-ingress` (also `/`).

## Manifests (exercise 1.13)

The page now has a todo UI (still static, no backend yet):

- An `<input type="text" maxlength="140">` with a live `N/140` counter; the submit button is disabled while the input is over 140 characters (the `maxlength` attribute also stops longer input in the browser).
- A `Send` button (`type="submit"`) inside the form — for now it only prevents the default submit and updates the counter.
- A hardcoded list of existing todos (`Learn Kubernetes basics`, `Deploy the project to k3d`, `Cache the image on a persistent volume`).

## Manifests (exercise 2.2)

The todos now live in a new service, `../todo_backend` (`GET /todos` and `POST /todos`). This application still serves the page and the cached image.

- `index.html`: the hardcoded list is gone. The browser loads the todos from `/todos`, and `Send` creates one with `POST /todos` and refreshes the list.
- `manifests/ingress.yaml`: also routes `/todos` to `todo-backend-svc`, so the page and the API share the same origin.
- `manifests/deployment.yaml`: uses `the_project:1.1`.

From the repository root:

```sh
docker build -t the_project:1.1 the_project
docker build -t todo_backend:1.0 todo_backend
k3d image import the_project:1.1 todo_backend:1.0 -c <cluster>
kubectl delete ingress log-output-ingress --ignore-not-found
kubectl apply -f volumes/the-project-pv.yaml -f volumes/the-project-pvc.yaml
kubectl apply -f todo_backend/manifests/ -f the_project/manifests/
```

Then open http://localhost:8081. If `the-project-pvc` stays `Pending` because the volume is `Released`, delete and recreate `the-project-pv`.

## Manifests (exercise 2.4)

Everything of the project now runs in the `project` namespace (`../namespaces/project.yaml`), set with `metadata.namespace` in the manifests of this application, `../todo_backend` and `../volumes/the-project-pvc.yaml`. The PersistentVolume `the-project-pv` has no namespace because it is a cluster-wide resource.

A claim cannot be moved to another namespace, so it is deleted and created again. The volume must be recreated too: once `Released` it does not bind to a new claim. Its files stay on the node (`Retain`), so the cached image is kept.

From the repository root (the first two commands remove the old copies from `default`):

```sh
kubectl delete deployment/the-project service/the-project-svc ingress/the-project-ingress deployment/todo-backend service/todo-backend-svc pvc/the-project-pvc -n default --ignore-not-found
kubectl delete pv/the-project-pv --ignore-not-found
kubectl delete ingress/log-output-ingress -n exercises --ignore-not-found
kubectl apply -f namespaces/project.yaml
kubectl apply -f volumes/the-project-pv.yaml -f volumes/the-project-pvc.yaml
kubectl apply -f todo_backend/manifests/ -f the_project/manifests/
kubectl get all,ingress,pvc -n project
```

`log-output-ingress` also claims `/`, even from another namespace, so only one of the two can be deployed at a time.

## Run locally

```sh
cd the_project
docker build -t the_project:1.1 .
docker run --rm -p 3000:3000 the_project:1.1
```

This serves only the page and the image: the todos need `todo_backend` behind the same Ingress.

## Deploy to k3d

Build and import the images as in exercise 2.2, then apply the manifests as in exercise 2.4.

```sh
kubectl logs -n project -l app=the-project
curl localhost:8081
```

## Verify in the cluster

```sh
kubectl port-forward -n project deployment/the-project 8080:3000
curl localhost:8080
```

Then open http://localhost:8080 in a browser.

## Clean up

```sh
k3d cluster delete mycluster
```
