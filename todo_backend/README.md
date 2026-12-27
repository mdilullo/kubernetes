# todo_backend

Node.js service for exercise 2.2: keeps the todos of `the_project`. It prints `Server started in port NNNN` on startup and listens on `PORT` (default 3000).

- `GET /todos`: returns the todos as a JSON array of `{ "id", "content" }`.
- `POST /todos`: creates a todo from `{ "content": "..." }` and returns it with status 201. Empty content, content over 140 characters and invalid JSON return 400 with `{ "error" }`.

## Manifests (exercise 2.2)

- `manifests/deployment.yaml`: 1 replica running `todo_backend:1.0`. The todos are only in memory, so they are lost when the pod restarts.
- `manifests/service.yaml`: ClusterIP service `todo-backend-svc` exposing port 80 to container port 3000.

The Ingress lives in `the_project/manifests/ingress.yaml` (`the-project-ingress`), which routes `/todos` to `todo-backend-svc`. See `../the_project/README.md` to deploy both applications.

## Manifests (exercise 2.4)

The Deployment and the Service now run in the `project` namespace (`../namespaces/project.yaml`), together with `the_project`. See `../the_project/README.md` for the commands to move them from `default`.

## Run locally

```sh
cd todo_backend
docker build -t todo_backend:1.0 .
docker run --rm -p 3000:3000 todo_backend:1.0
curl -X POST -H 'Content-Type: application/json' -d '{"content":"Learn Kubernetes"}' localhost:3000/todos
curl localhost:3000/todos
```
