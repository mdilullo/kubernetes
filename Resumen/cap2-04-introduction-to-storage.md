# Cap. 2 · 4: Introduction to Storage

Fuente: [DevOps with Kubernetes 2026 – Chapter 2: Introduction to Storage](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026/chapter-2/introduction-to-storage)

## Resumen en 4 ideas

1. **El almacenamiento es lo difícil de Kubernetes**: los pods se mueven y se replican fácil, pero los datos están atados a un disco concreto.
2. **emptyDir**: carpeta compartida *dentro de un pod*. Sobrevive al reinicio de un contenedor, pero **muere con el pod** (o si el pod cambia de nodo). Sirve para caché o para pasar archivos entre dos contenedores del mismo pod.
3. **PersistentVolume (PV)**: un pedazo de almacenamiento del clúster con **vida propia**, independiente de los pods. Lo provee el administrador o la nube (en GKE, Cap. 4 y 5).
4. **PersistentVolumeClaim (PVC)**: el **pedido** de almacenamiento que hace una app. Kubernetes lo **vincula** (*bind*) con un PV compatible; el Deployment usa el PVC, nunca el PV directamente.

## Cuadro sinóptico

```mermaid
flowchart LR
    R["Storage<br/>Cap. 2"]
    R --> E["<b>emptyDir</b><br/>Carpeta compartida entre contenedores de un pod<br/>Vive lo que vive el pod · caché o intercambio de archivos"]
    R --> PV["<b>PersistentVolume (PV)</b><br/>Almacenamiento del clúster con vida propia<br/>Lo crea el admin o la nube (disco local, NFS, cloud)"]
    R --> PVC["<b>PersistentVolumeClaim (PVC)</b><br/>Pedido de almacenamiento de la app<br/>Se vincula a un PV · si no hay, queda Pending"]
    PVC -- "bind" --> PV
    R --> L["<b>PV local en k3d</b><br/>Usa una carpeta de un nodo (/tmp/kube)<br/>Atado a ese nodo · NO para producción"]
    style PVC stroke-width:3px
```

## emptyDir vs. PersistentVolume

| | emptyDir | PersistentVolume + PVC |
| --- | --- | --- |
| Alcance | Un solo pod | Todo el clúster |
| Ciclo de vida | Muere con el pod | Independiente de los pods |
| Reinicio de un contenedor | Los datos siguen | Los datos siguen |
| Borrar o mover el pod | **Se pierden los datos** | Los datos siguen |
| Usos | Caché, compartir archivos entre contenedores del pod | Datos que tienen que durar (archivos, bases de datos) |
| Ejemplo del curso | *image-finder* e *image-response* en el mismo pod | La imagen sigue ahí después de borrar y recrear el Deployment |

**Importante:** nunca uses emptyDir para guardar algo que no podés perder, como el respaldo de una base de datos.

## emptyDir: dos contenedores, un volumen

```yaml
spec:
  volumes:                      # 1. se declara el volumen a nivel de pod
    - name: shared-image
      emptyDir: {}
  containers:
    - name: image-finder        # descarga la imagen
      image: jakousa/dwk-app3-image-finder:b7fc18de...
      volumeMounts:             # 2. cada contenedor lo monta
        - name: shared-image
          mountPath: /usr/src/app/files
    - name: image-response      # muestra la imagen
      image: jakousa/dwk-app3-image-response:b7fc18de...
      volumeMounts:
        - name: shared-image
          mountPath: /usr/src/app/files
```

Los dos contenedores ven la misma carpeta `/usr/src/app/files`. El `name` del volumen es lo que une la declaración con cada montaje.

## Persistent Volume en 3 piezas

**0. Crear la carpeta en el nodo** (los nodos de k3d son contenedores):

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube
```

**1. PersistentVolume** (lo "físico"; lo administra el clúster):

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: example-pv
spec:
  storageClassName: my-example-pv   # nombre que usará el PVC para pedirlo
  capacity:
    storage: 1Gi
  volumeMode: Filesystem            # se monta como carpeta
  accessModes:
    - ReadWriteOnce
  local:
    path: /tmp/kube                 # carpeta en el nodo
  nodeAffinity:                     # solo para "local": en qué nodo existe
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: kubernetes.io/hostname
              operator: In
              values:
                - k3d-k3s-default-agent-0
```

**2. PersistentVolumeClaim** (el pedido de la app):

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: image-claim                 # nombre que usa el Deployment
spec:
  storageClassName: my-example-pv   # tiene que coincidir con el del PV
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
```

**3. Deployment** (usa el PVC en lugar de emptyDir):

```yaml
volumes:
  - name: shared-image
    persistentVolumeClaim:
      claimName: image-claim
```

**Cómo se conectan:** Deployment → `claimName` → PVC → `storageClassName` → PV → carpeta del nodo.

## Conceptos para no confundir

- **PV = el disco; PVC = el pedido de disco.** El desarrollador escribe el PVC; el PV suele ser cosa del administrador (por eso el ejercicio 1.11 pide guardarlos en una carpeta aparte).
- **Bind:** cuando Kubernetes encuentra un PV que cumple el PVC (clase, tamaño, modo de acceso), los vincula. Si no encuentra ninguno, el PVC queda en **Pending**.
- **ReadWriteOnce:** el volumen se monta en modo lectura/escritura desde un solo nodo.
- **PV local:** queda atado a un nodo; si ese nodo se cae, los datos no están disponibles. Para producción se usa almacenamiento de la nube o sistemas como Rook, OpenEBS o Longhorn.

## Comandos clave

| Para qué | Comando |
| --- | --- |
| Crear la carpeta del PV local en el nodo | `docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube` |
| Aplicar PV, PVC y Deployment | `kubectl apply -f <archivo>.yaml` |
| Ver volúmenes y claims | `kubectl get pv,pvc` |
| Probar la persistencia | `kubectl delete -f deployment.yaml` y volver a `kubectl apply -f deployment.yaml` |
| Logs de un contenedor en un pod con varios | `kubectl logs <pod> -c <contenedor>` |

## Preguntas de repaso

1. ¿Por qué el almacenamiento es más difícil en Kubernetes que el cómputo?
2. ¿Qué pasa con los datos de un emptyDir si se reinicia un contenedor? ¿Y si se borra el pod?
3. Dá dos usos válidos de emptyDir y uno donde sería un error usarlo.
4. ¿Qué diferencia hay entre un PersistentVolume y un PersistentVolumeClaim? ¿Quién escribe cada uno?
5. ¿Qué campo une un PVC con su PV? ¿Y el Deployment con el PVC?
6. ¿En qué casos un PVC queda en estado Pending?
7. ¿Por qué un PV local no sirve para producción?
8. ¿Para qué sirve `nodeAffinity` en un PV local?

**Ejercicios de esta página:** 1.10 (Log output en dos contenedores de un pod compartiendo un archivo), 1.11 (Ping-pong y Log output comparten un PV; PV/PVC en carpeta aparte), 1.12 (proyecto con imagen de Lorem Picsum cacheada 10 minutos en un PV), 1.13 (proyecto con campo de todo, botón y lista).
