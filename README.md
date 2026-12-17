# DevOps with Kubernetes 2026

Exercises for the [DevOps with Kubernetes](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026) course (MOOC.fi, University of Helsinki).

Deadline: **January 31, 2027**. Exercises from chapters 2 to 6.

## Exercises


- [1.1.](https://github.com/mdilullo/kubernetes/tree/main/log_output)
- [1.2.](https://github.com/mdilullo/kubernetes/tree/main/the_project)

- [1.2.](https://github.com/https://github.com/mdilullo/kubernetes/tree/main/the_project)

## Layout

- One folder per application, each with its code, its manifests (`manifests/`) and its `README.md`.
- One GitHub release per exercise, using the exercise number as the tag (for example `1.1`).

## Local tools

- Docker
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [k3d](https://k3d.io/) for the local cluster
- [GitHub CLI](https://cli.github.com/) (`gh auth login`), used by the release script

To check they are installed: `./scripts/check-env.sh`

## Publishing an exercise

With the exercise changes already committed:

```sh
./scripts/release.sh 1.2 the_project
```

The script adds the exercise link under the right chapter and creates the release with the exercise number as the tag.
