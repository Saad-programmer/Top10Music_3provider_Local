# Lancer Top 10 Music avec Docker

L'application utilise deux conteneurs sur un réseau Docker privé :

- `top10-music` : serveur web sur `http://localhost:3000`.
- `provider-local` : lecture de la bibliothèque MP3 sur le réseau privé uniquement. Le port 4000 n'est pas publié sur l'hôte.

La bibliothèque `/home/alan/Music` est montée en lecture seule dans le conteneur local.

## Construire et lancer

Depuis la racine du projet :

```bash
docker network create music-net

docker build -t provider-local ./provider-local
docker run -d --name provider-local --network music-net \
  -v /home/alan/Music:/music:ro --restart unless-stopped provider-local

docker build -t top10-music .
docker run -d --name top10-music --network music-net -p 3000:3000 \
  -e LOCAL_PROVIDER_URL=http://provider-local:4000 \
  --restart unless-stopped top10-music
```

Ouvrir ensuite http://localhost:3000.

## Arrêter et redémarrer

```bash
docker stop top10-music provider-local
docker start provider-local top10-music
```

## Supprimer les conteneurs et le réseau

```bash
docker rm -f top10-music provider-local
docker network rm music-net
```

## Permissions des fichiers MP3

Les deux images exécutent Node.js avec l'utilisateur `node` (UID 1000). Vérifier l'UID de l'utilisateur hôte avec `id -u`. Si le résultat n'est pas `1000`, ajouter `--user $(id -u):$(id -g)` à la commande `docker run` de `provider-local`.
