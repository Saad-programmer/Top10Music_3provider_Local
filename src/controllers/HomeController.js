// Responsabilité : traiter la page d'accueil et déléguer au registre, au provider et à la vue.
// GRASP Controller : reçoit la requête HTTP sans contenir le parsing Deezer ou iTunes.
// Low Coupling : ne dépend que des interfaces et services injectés par main.js.
class HomeController {
  constructor(registry, view) {
    this.registry = registry;
    this.view = view;
  }

  async handle(req, res, url) {
    let providerName = url.searchParams.get('provider') || 'deezer';
    if (!this.registry.names().includes(providerName)) providerName = 'deezer';

    const provider = this.registry.get(providerName);
    const genre = this.registry.normalizeGenre(providerName, url.searchParams.get('genre') ?? '0');
    let tracks = null;
    let error = null;

    try {
      tracks = await provider.fetchTop(genre, 10);
    } catch (providerError) {
      error = providerError.message;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(this.view.page(providerName, genre, tracks, error));
  }
}

module.exports = HomeController;
