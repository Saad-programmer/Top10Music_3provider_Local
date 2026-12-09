// Responsabilité : créer les objets de l'application et démarrer le serveur HTTP.
// GRASP Creator : main crée les dépendances et les injecte dans les classes qui les utilisent.
const http = require('node:http');
const Router = require('./router');
const HomeController = require('./controllers/HomeController');
const ProviderRegistry = require('./registry/ProviderRegistry');
const DeezerProvider = require('./providers/DeezerProvider');
const ITunesProvider = require('./providers/ITunesProvider');
const LocalProvider = require('./providers/LocalProvider');
const HtmlView = require('./views/HtmlView');
const CoverController = require('./controllers/CoverController');

const PORT = Number(process.env.PORT || 3000);
const registry = new ProviderRegistry();
registry.add('deezer', new DeezerProvider());
registry.add('itunes', new ITunesProvider());
registry.add('local', new LocalProvider(process.env.LOCAL_PROVIDER_URL));

const view = new HtmlView(registry);
const homeController = new HomeController(registry, view);
const coverController = new CoverController(process.env.LOCAL_PROVIDER_URL);
const router = new Router();
router.add('GET', '/', homeController);
router.add('GET', '/cover/:id', coverController);

const server = http.createServer((req, res) => {
  router.handle(req, res).catch((error) => {
    console.error(`Erreur du serveur : ${error.message}`);
    if (!res.headersSent) res.writeHead(500);
    res.end('Erreur interne du serveur');
  });
});

server.listen(PORT, () => console.log(`Top 10 Music sur http://localhost:${PORT}`));
