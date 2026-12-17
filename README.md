# DevOps with Kubernetes 2026

Ejercicios del curso [DevOps with Kubernetes](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026) (MOOC.fi, Universidad de Helsinki).

Fecha límite: **31 de enero de 2027**. Ejercicios de los capítulos 2 a 6.

## Ejercicios

Cada link apunta a la carpeta de la aplicación tal como quedó en el release de ese ejercicio.

| Ejercicio | Release |
|-----------|---------|
| 1.1 | [first-deploy](https://github.com/mdilullo/kubernetes/tree/1.1/first-deploy) |
<!-- ejercicios -->

## Organización

- Una carpeta por aplicación, cada una con su código, sus manifiestos (`manifests/`) y su `README.md`.
- Un release de GitHub por ejercicio, con el mismo número como tag (por ejemplo `1.1`).

## Herramientas locales

- Docker
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [k3d](https://k3d.io/) para el cluster local
- [GitHub CLI](https://cli.github.com/) (`gh auth login`), que usa el script de publicación

Para verificar que estén instaladas: `./scripts/check-env.sh`

## Publicar un ejercicio

Con los cambios del ejercicio ya commiteados:

```sh
./scripts/release.sh 1.1 log_output
```
