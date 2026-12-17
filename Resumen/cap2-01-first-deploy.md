# Cap. 2 · 1: First deploy

Fuente: [DevOps with Kubernetes 2026 – Chapter 2: First deploy](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026/chapter-2/first-deploy)

## Resumen en 4 ideas

1. **Microservicios**: servicios chicos y autónomos que trabajan juntos (lo opuesto es el **monolito**). Usarlos solo "cuando hay una muy buena razón".
2. **Kubernetes (K8s)**: orquestador de contenedores. Declarás "quiero 6 copias de este proceso con X recursos" y el clúster se encarga de arrancarlas, reiniciarlas y conectarlas.
3. **Clúster local con k3d**: k3d levanta K3s (un Kubernetes liviano) dentro de contenedores Docker; con **kubectl** le hablás al clúster.
4. **Primer deploy**: un **Deployment** crea un **ReplicaSet**, que mantiene la cantidad de **Pods** pedida. Lo correcto es definirlo en un **YAML** y aplicarlo (enfoque **declarativo**).

## Cuadro sinóptico

```mermaid
flowchart LR
    R["First deploy<br/>Cap. 2"]
    R --> M["<b>Microservicios</b><br/>Servicios chicos y autónomos (≠ monolito)<br/>Razones: deploy independiente, datos aislados,<br/>reflejar la organización"]
    R --> K["<b>Kubernetes (K8s)</b><br/>Orquestador: arranca, reinicia, conecta y vigila contenedores<br/>Declarás el estado deseado; N máquinas como una sola"]
    R --> C["<b>Clúster local: k3d + kubectl</b><br/>Nodos = contenedores Docker con K3s<br/>Server node: control plane y API · Agent node: corre pods"]
    R --> O["<b>Objetos: Deployment → ReplicaSet → Pod</b><br/>Deployment: imagen y cantidad · ReplicaSet: mantiene N<br/>Pod: 1..N contenedores con red y disco compartidos; efímero"]
    R --> D["<b>Configuración declarativa (YAML)</b><br/>manifests/deployment.yaml + kubectl apply<br/>Actualizar = tag nuevo + apply · delete = antipatrón"]
    style O stroke-width:3px
```

## Comandos clave

| Para qué | Comando |
| --- | --- |
| Crear clúster con 2 agentes | `k3d cluster create -a 2` |
| Parar / arrancar / borrar el clúster | `k3d cluster stop` · `k3d cluster start` · `k3d cluster delete` |
| Ver los nodos (son contenedores) | `docker ps` |
| Ver la kubeconfig | `k3d kubeconfig get k3s-default` |
| Elegir el clúster en kubectl | `kubectl config use-context k3d-k3s-default` |
| Comprobar conexión | `kubectl cluster-info` |
| Deploy imperativo (solo para probar) | `kubectl create deployment hashgenerator-dep --image=jakousa/dwk-app1` |
| Listar objetos | `kubectl get pods` · `kubectl get deployments` |
| Ver logs de un pod | `kubectl logs -f <nombre-del-pod>` |
| Explicar un recurso | `kubectl explain pod` |
| Aplicar / borrar un manifest | `kubectl apply -f manifests/deployment.yaml` · `kubectl delete -f ...` |
| Usar una imagen local (solo k3d) | `k3d image import <imagen>` + `imagePullPolicy: IfNotPresent` |
| Autocompletado | `source <(kubectl completion bash)` |

**Flujo para actualizar la app:** `docker build -t <imagen>:<tag-nuevo>` → `docker push <imagen>:<tag-nuevo>` → cambiar el tag en `deployment.yaml` → `kubectl apply -f manifests/deployment.yaml`. Si el tag no cambia, Kubernetes no actualiza nada.

## Imperativo vs. declarativo

| | Imperativo | Declarativo |
| --- | --- | --- |
| Qué decís | Cómo **cambiar** el estado | Cómo **tiene que ser** el estado |
| Ejemplo | `kubectl scale ... --replicas=4` | `replicas: 4` en el YAML + `apply` |
| Queda registrado | No (solo en tu historial de terminal) | Sí, en un archivo versionado en Git |
| Riesgo | Baja el *bus factor*: solo vos sabés qué corriste | El equipo ve el estado en los archivos |

```yaml
apiVersion: apps/v1
kind: Deployment            # tipo de objeto
metadata:
  name: hashgenerator-dep   # nombre del Deployment
spec:
  replicas: 1               # cuántos pods queremos
  selector:
    matchLabels:
      app: hashgenerator    # qué pods controla (por etiqueta)
  template:                 # molde de cada pod
    metadata:
      labels:
        app: hashgenerator
    spec:
      containers:
        - name: hashgenerator
          image: jakousa/dwk-app1:b7fc18de2376da80ff0cfc72cf581a9f94d10e64   # tag fijo
```

- **Importante:** para actualizar, `apply` sobre lo existente; Kubernetes hace un *rolling update* (cambia los pods de a poco, sin caída). `delete` es un antipatrón, solo como último recurso.
- **Importante:** usá tags concretos, no `latest`; el tag nuevo es lo que le avisa a Kubernetes que hay una imagen nueva.

## Preguntas de repaso

1. ¿Cuáles son las 3 razones principales para usar microservicios según Newman y Fowler?
2. ¿Qué resuelve un orquestador que no resuelve `docker run`?
3. ¿Qué diferencia hay entre un *server node* y un *agent node*?
4. Si borrás un pod a mano, ¿qué objeto lo vuelve a crear y por qué?
5. ¿Por qué no deberías editar el ReplicaSet directamente?
6. Aplicaste un `deployment.yaml` nuevo y la app no cambió. ¿Cuál es la causa más probable?
7. ¿Por qué `kubectl delete` es un antipatrón para actualizar?
8. ¿Qué archivo usa kubectl para saber a qué clúster conectarse y dónde está por defecto?

**Ejercicios de esta página:** 1.1 (Log output), 1.2 (proyecto: servidor con `PORT`), 1.3 (Log output con manifest), 1.4 (`deployment.yaml` del proyecto).
