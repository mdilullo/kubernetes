# Cap. 2 · 3: Introduction to Networking

Fuente: [DevOps with Kubernetes 2026 – Chapter 2: Introduction to Networking](https://courses.mooc.fi/org/uh-cs/courses/devops-with-kubernetes-2026/chapter-2/introduction-to-networking)

## Resumen en 4 ideas

1. **Los pods son efímeros**: se crean y se destruyen todo el tiempo, así que nadie debería conectarse a "un pod en particular".
2. **`kubectl port-forward`** abre un túnel de tu máquina a un pod. Sirve para probar y depurar, **no** para producción.
3. **Service** (capa 4, TCP/UDP): da un punto de acceso estable a un grupo de pods (elegidos por etiqueta) y reparte el tráfico entre ellos. Tipos vistos: **NodePort** y **ClusterIP** (LoadBalancer llega en el Cap. 4).
4. **Ingress** (capa 7, HTTP): enruta pedidos por ruta o host hacia distintos Services, como un reverse proxy (Nginx). Necesita un **Ingress controller**; K3s trae **Traefik**.

## Cuadro sinóptico

```mermaid
flowchart LR
    R["Networking<br/>Cap. 2"]
    R --> PF["<b>port-forward</b><br/>kubectl port-forward POD 3003:3000<br/>Túnel local → pod · solo desarrollo"]
    R --> S["<b>Service</b> (capa 4)<br/>Acceso estable a pods por label<br/>Balancea entre réplicas"]
    S --> NP["<b>NodePort</b><br/>Abre un puerto 30000–32767 en todos los nodos<br/>Poco flexible · no se usa en producción"]
    S --> CIP["<b>ClusterIP</b><br/>IP interna, solo dentro del clúster<br/>Es el destino típico de un Ingress"]
    S --> LB["<b>LoadBalancer</b><br/>Balanceador del proveedor cloud<br/>Se ve en el Cap. 4"]
    R --> I["<b>Ingress</b> (capa 7)<br/>Reglas HTTP: path/host → Service<br/>Requiere controller (Traefik en K3s)"]
    R --> G["<b>Gateway API</b><br/>Sucesor más expresivo del Ingress<br/>Se ve en el Cap. 4"]
    style S stroke-width:3px
    style I stroke-width:3px
```

## Preparar el clúster k3d para recibir tráfico

Los nodos de k3d son contenedores, así que hay que **publicar puertos al crear el clúster**:

```bash
k3d cluster delete
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

| Puerto local | Va a | Se usa para |
| --- | --- | --- |
| `8081` | puerto 80 del load balancer de k3d | Ingress (Traefik escucha en el 80) |
| `8082` | puerto 30080 del nodo `agent-0` | Service NodePort |

**Importante:** `@agent:0` solo decide qué nodo recibe el tráfico desde tu máquina. Después, el Service lo lleva al pod esté en el nodo que esté.

## Los tres puertos de un Service

```yaml
apiVersion: v1
kind: Service
metadata:
  name: hashresponse-svc
spec:
  type: NodePort
  selector:
    app: hashresponse      # a qué pods manda el tráfico (label del Deployment)
  ports:
    - name: http
      protocol: TCP
      nodePort: 30080      # puerto abierto en TODOS los nodos (30000–32767)
      port: 1234           # puerto del Service dentro del clúster
      targetPort: 3000     # puerto donde escucha el contenedor
```

| Campo | Quién lo usa | Ejemplo |
| --- | --- | --- |
| `targetPort` | El contenedor | La app escucha en `3000` |
| `port` | Otros pods del clúster | `hashresponse-svc:1234` |
| `nodePort` | Tráfico de afuera del clúster | `localhost:8082` → `30080` |

**Duda frecuente:** el `selector` del Service tiene que coincidir con las `labels` del template del Deployment. Si no coinciden, el Service no encuentra pods y no responde.

## Flujo del tráfico

**Con NodePort** (`http://localhost:8082`):

```
localhost:8082 → k3d → nodo:30080 (NodePort) → Service → Pod:3000
```

**Con Ingress** (`http://localhost:8081`):

```
localhost:8081 → load balancer k3d:80 → Ingress controller (Traefik)
  → regla "path: /" → Service ClusterIP :2345 → Pod:3000
```

```yaml
# service.yaml (ClusterIP)            # ingress.yaml
apiVersion: v1                        apiVersion: networking.k8s.io/v1
kind: Service                         kind: Ingress
metadata:                             metadata:
  name: hashresponse-svc                name: dwk-material-ingress
spec:                                 spec:
  type: ClusterIP                       rules:
  selector:                             - http:
    app: hashresponse                       paths:
  ports:                                    - path: /
    - port: 2345                              pathType: Prefix
      protocol: TCP                           backend:
      targetPort: 3000                          service:
                                                  name: hashresponse-svc
                                                  port:
                                                    number: 2345
```

`kubectl apply -f manifests` aplica todos los archivos de la carpeta de una vez.

## Service vs. Ingress

| | Service | Ingress |
| --- | --- | --- |
| Capa OSI | 4 (TCP/UDP) | 7 (HTTP) |
| Qué decide | A qué pods va el tráfico | A qué Service va cada URL (path/host) |
| Necesita algo extra | No | Un Ingress controller (Traefik, Nginx, Istio) |
| Varias apps en un puerto | No (un NodePort por app) | Sí, separando por ruta (`/`, `/pingpong`) |

## Comandos clave

| Para qué | Comando |
| --- | --- |
| Ver pods (abreviado) | `kubectl get po` |
| Túnel local a un pod | `kubectl port-forward <pod> 3003:3000` |
| Aplicar toda la carpeta | `kubectl apply -f manifests` |
| Ver Services e Ingresses | `kubectl get svc,ing` |
| Borrar un Service | `kubectl delete -f manifests/service.yaml` |

## Preguntas de repaso

1. ¿Por qué no conviene conectarse directamente a la IP de un pod?
2. ¿Para qué sirve `port-forward` y por qué no se usa en producción?
3. En un Service NodePort, ¿qué diferencia hay entre `port`, `targetPort` y `nodePort`?
4. ¿Por qué NodePort no se usa en producción? ¿Qué se usa en su lugar en la nube?
5. ¿Qué pasa si el `selector` del Service no coincide con las labels del pod?
6. ¿En qué capa del modelo OSI trabaja un Service y en cuál un Ingress? ¿Qué implica esa diferencia?
7. ¿Por qué un Ingress no funciona solo? ¿Qué trae K3s para eso?
8. ¿Por qué al pasar a Ingress se cambia el Service de NodePort a ClusterIP?

**Ejercicios de esta página:** 1.5 (proyecto responde en `/`, probar con port-forward), 1.6 (proyecto con NodePort), 1.7 (Log output con endpoint de estado + Ingress), 1.8 (proyecto con Ingress), 1.9 (app ping-pong en `/pingpong`, compartiendo Ingress con Log output).
