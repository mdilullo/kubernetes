# DevOps with Kubernetes 2026

Exercises for the [DevOps with Kubernetes](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026) course (MOOC.fi, University of Helsinki).

Deadline: **January 31, 2027**. Exercises from chapters 2 to 6.

## Exercises

### Chapter 2

- [1.1.](https://github.com/mdilullo/kubernetes/tree/1.1/log_output)
- [1.2.](https://github.com/mdilullo/kubernetes/tree/1.2/the_project)
- [1.3.](https://github.com/mdilullo/kubernetes/tree/1.3/log_output)
- [1.4.](https://github.com/mdilullo/kubernetes/tree/1.4/the_project)
- [1.5.](https://github.com/mdilullo/kubernetes/tree/1.5/the_project)
- [1.6.](https://github.com/mdilullo/kubernetes/tree/1.6/the_project)
- [1.7.](https://github.com/mdilullo/kubernetes/tree/1.7/log_output)
- [1.8.](https://github.com/mdilullo/kubernetes/tree/1.8/the_project)
- [1.9.](https://github.com/mdilullo/kubernetes/tree/1.9/ping_pong)
- [1.10.](https://github.com/mdilullo/kubernetes/tree/1.10/log_output)
- [1.11.](https://github.com/mdilullo/kubernetes/tree/1.11/volumes)
- [1.12.](https://github.com/mdilullo/kubernetes/tree/1.12/the_project)
- [1.13.](https://github.com/mdilullo/kubernetes/tree/1.13/the_project)

### Chapter 3

- [2.1.](https://github.com/mdilullo/kubernetes/tree/2.1/log_output)
- [2.2.](https://github.com/mdilullo/kubernetes/tree/2.2/the_project)
- [2.3.](https://github.com/mdilullo/kubernetes/tree/2.3/log_output)
- [2.4.](https://github.com/mdilullo/kubernetes/tree/2.4/the_project)

## Layout

- One folder per application, each with its code, its manifests (`manifests/`) and its `README.md`.
- One GitHub release per exercise, with the exercise number as the tag (for example `1.1`). Each exercise link opens the exercise folder at that tag.

## Local tools

- Docker
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [k3d](https://k3d.io/) for the local cluster
- [GitHub CLI](https://cli.github.com/) (`gh auth login`), used by the release script

To check they are installed: `./scripts/check-env.sh`

## Publishing an exercise

With the exercise changes already committed:

```sh
./scripts/release.sh 1.4 the_project
```

The script creates the tag and release with the exercise number, adds the link to that tag under the right chapter and pushes everything.
