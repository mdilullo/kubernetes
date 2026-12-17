# the_project

Node.js web server for exercise 1.2: prints `Server started in port NNNN` on startup and listens on the port given by the `PORT` environment variable (3000 by default).

## Run locally

```sh
cd the_project
docker build -t the_project:1.0 .
docker run --rm -p 3000:3000 the_project:1.0
```

## Deploy to k3d

```sh
k3d cluster create mycluster
k3d image import the_project:1.0 -c mycluster
kubectl apply -f manifests/
kubectl logs -l app=the-project
```

## Clean up

```sh
k3d cluster delete mycluster
```
