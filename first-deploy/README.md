# first-deploy

App de Node.js para el ejercicio 1.1: genera un string aleatorio al arrancar, lo guarda en memoria y lo imprime cada 5 segundos con un timestamp. Responde `pong N` (contador de peticiones) en el puerto 3000.

## Correr localmente

```sh
cd first-deploy
docker build -t first-deploy:1.0 .
docker run --rm -p 3000:3000 first-deploy:1.0
```

## Desplegar en k3d

```sh
k3d cluster create mycluster -p 30080:30080@loadbalancer
k3d image import first-deploy:1.0 -c mycluster
kubectl apply -f manifests/
kubectl logs -l app=first-deploy -f
curl localhost:30080
```

## Limpiar

```sh
k3d cluster delete mycluster
```
