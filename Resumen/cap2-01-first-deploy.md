# Ch. 2 / 1: First deploy

Source: [DevOps with Kubernetes 2026 - Chapter 2: First deploy](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026/chapter-2/first-deploy)

## Summary in 4 ideas

1. **Microservices**: small, autonomous services that work together (the opposite is a **monolith**). Use them only "when there is a very good reason".
2. **Kubernetes (K8s)**: container orchestrator. You declare "I want 6 copies of this process with X resources" and the cluster starts, restarts and connects them.
3. **Local cluster with k3d**: k3d runs K3s (a lightweight Kubernetes) inside Docker containers; you talk to the cluster with **kubectl**.
4. **First deploy**: a **Deployment** creates a **ReplicaSet**, which keeps the requested number of **Pods**. The right way is to define it in a **YAML** file and apply it (declarative approach).

## Overview diagram

```mermaid
flowchart LR
    R["First deploy<br/>Ch. 2"]
    R --> M["<b>Microservices</b><br/>Small, autonomous services (not a monolith)<br/>Reasons: independent deploy, isolated data,<br/>mirroring the organization"]
    R --> K["<b>Kubernetes (K8s)</b><br/>Orchestrator: starts, restarts, connects and watches containers<br/>You declare the desired state; N machines as one"]
    R --> C["<b>Local cluster: k3d + kubectl</b><br/>Nodes = Docker containers running K3s<br/>Server node: control plane and API / Agent node: runs pods"]
    R --> O["<b>Objects: Deployment -> ReplicaSet -> Pod</b><br/>Deployment: image and count / ReplicaSet: keeps N<br/>Pod: 1..N containers sharing network and disk; ephemeral"]
    R --> D["<b>Declarative configuration (YAML)</b><br/>manifests/deployment.yaml + kubectl apply<br/>Update = new tag + apply / delete = anti-pattern"]
    style O stroke-width:3px
```

## Key commands

| Purpose | Command |
| --- | --- |
| Create a cluster with 2 agents | `k3d cluster create -a 2` |
| Stop / start / delete the cluster | `k3d cluster stop` / `k3d cluster start` / `k3d cluster delete` |
| List the nodes (they are containers) | `docker ps` |
| Show the kubeconfig | `k3d kubeconfig get k3s-default` |
| Select the cluster in kubectl | `kubectl config use-context k3d-k3s-default` |
| Check the connection | `kubectl cluster-info` |
| Imperative deploy (testing only) | `kubectl create deployment hashgenerator-dep --image=jakousa/dwk-app1` |
| List objects | `kubectl get pods` / `kubectl get deployments` |
| Show pod logs | `kubectl logs -f <pod-name>` |
| Explain a resource | `kubectl explain pod` |
| Apply / delete a manifest | `kubectl apply -f manifests/deployment.yaml` / `kubectl delete -f ...` |
| Use a local image (k3d only) | `k3d image import <image>` + `imagePullPolicy: IfNotPresent` |
| Autocompletion | `source <(kubectl completion bash)` |

**Flow to update the app:** `docker build -t <image>:<new-tag>` -> `docker push <image>:<new-tag>` -> change the tag in `deployment.yaml` -> `kubectl apply -f manifests/deployment.yaml`. If the tag does not change, Kubernetes does not update anything.

## Imperative vs. declarative

| | Imperative | Declarative |
| --- | --- | --- |
| What you say | How to **change** the state | How the state **must be** |
| Example | `kubectl scale ... --replicas=4` | `replicas: 4` in the YAML + `apply` |
| Keeps a record | No (only in your terminal history) | Yes, in a file versioned in Git |
| Risk | Lowers the *bus factor*: only you know what you ran | The team sees the state in the files |

```yaml
apiVersion: apps/v1
kind: Deployment            # object type
metadata:
  name: hashgenerator-dep   # Deployment name
spec:
  replicas: 1               # how many pods we want
  selector:
    matchLabels:
      app: hashgenerator    # which pods it controls (by label)
  template:                 # template for each pod
    metadata:
      labels:
        app: hashgenerator
    spec:
      containers:
        - name: hashgenerator
          image: jakousa/dwk-app1:b7fc18de2376da80ff0cfc72cf581a9f94d10e64   # pinned tag
```

- **Important:** to update, `apply` on top of what exists; Kubernetes does a *rolling update* (replaces pods gradually, no downtime). `delete` is an anti-pattern, only as a last resort.
- **Important:** use concrete tags, not `latest`; the new tag is what tells Kubernetes there is a new image.

## Review questions

1. What are the 3 main reasons for using microservices according to Newman and Fowler?
2. What does an orchestrator solve that `docker run` does not?
3. What is the difference between a *server node* and an *agent node*?
4. If you delete a pod by hand, which object recreates it and why?
5. Why should you not edit the ReplicaSet directly?
6. You applied a new `deployment.yaml` and the app did not change. What is the most likely cause?
7. Why is `kubectl delete` an anti-pattern for updating?
8. Which file does kubectl use to know which cluster to connect to, and where is it by default?

**Exercises on this page:** 1.1 (Log output), 1.2 (project: server with `PORT`), 1.3 (Log output with manifest), 1.4 (project `deployment.yaml`).
