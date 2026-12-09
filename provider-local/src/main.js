// Responsabilité : créer les services, les injecter dans le controller et démarrer HTTP.
// GRASP Creator : main construit les objets et assemble leurs dépendances.
import http from 'node:http';
import Mp3Scanner from './services/Mp3Scanner.js';
import Id3MetadataReader from './services/Id3MetadataReader.js';
import LocalCoverService from './services/LocalCoverService.js';
import LocalCatalog from './services/LocalCatalog.js';
import LocalController from './controllers/LocalController.js';

const PORT = Number(process.env.PORT || 4000);
const MUSIC_DIRECTORY = process.env.MUSIC_DIR || '/music';

const scanner = new Mp3Scanner(MUSIC_DIRECTORY);
const metadataReader = new Id3MetadataReader();
const coverService = new LocalCoverService();
const catalog = new LocalCatalog(scanner, metadataReader, coverService);
const controller = new LocalController(catalog, coverService);

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  controller.handle(request, response, url).catch((error) => {
    console.error(`Erreur du catalogue local : ${error.message}`);
    if (!response.headersSent) response.writeHead(500);
    response.end('Impossible de lire la bibliothèque musicale.');
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Provider local à l'écoute sur le port ${PORT}`);
});
