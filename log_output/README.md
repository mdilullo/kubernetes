# log_output

App de Node.js para el ejercicio 1.1: genera un string aleatorio al arrancar, lo guarda en memoria y lo imprime cada 5 segundos con un timestamp. Responde `pong N` (contador de peticiones) en el puerto 3000.

## Correr localmente

```sh
cd log_output
docker build -t log_output:1.0 .
docker run --rm -p 3000:3000 log_output:1.0
```

## Desplegar en k3d

```sh
k3d cluster create mycluster -p 30080:30080@loadbalancer
k3d image import log_output:1.0 -c mycluster
kubectl apply -f manifests/
kubectl logs -l app=log_output -f
curl localhost:30080
```

## Limpiar

```sh
k3d cluster delete mycluster
```
