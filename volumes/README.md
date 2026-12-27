# volumes

Cluster-level storage manifests, kept apart from the applications (a cluster
administrator maintains PersistentVolumes; apps only reference the claim).

- `volume.yaml`: `dwk-volume` (hostPath PV) and `dwk-pvc` — shared by `ping_pong` and `log_output` (exercise 1.11).
- `the-project-pv.yaml` and `the-project-pvc.yaml`: `the-project-pv` (hostPath PV) and `the-project-pvc` — used by `the_project` to cache the image (exercise 1.12). The claim is in the `project` namespace (exercise 2.4).

Both PVs use `hostPath` and are pinned with `nodeAffinity` to
`k3d-k3s-default-agent-0`, so the pods of each app land on the same node and see
the same files.
