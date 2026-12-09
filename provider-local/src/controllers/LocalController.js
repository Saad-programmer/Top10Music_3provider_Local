// Responsabilité : recevoir les routes HTTP locales et déléguer au catalogue et au service de pochettes.
// GRASP Controller : ne contient pas la logique de parcours ni de lecture des tags.
export default class LocalController {
  constructor(catalog, coverService) {
    this.catalog = catalog;
    this.coverService = coverService;
  }

  sendJson(response, status, value) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(value));
  }

  async handle(request, response, url) {
    if (request.method === 'GET' && url.pathname === '/genres') {
      return this.sendJson(response, 200, await this.catalog.getGenres());
    }

    if (request.method === 'GET' && url.pathname === '/top') {
      const requestedLimit = Number.parseInt(url.searchParams.get('limit') || '10', 10);
      if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
        return this.sendJson(response, 400, { error: 'Le paramètre limit doit être un entier positif.' });
      }
      const limit = Math.min(requestedLimit, 100);
      const genre = url.searchParams.get('genre') || '0';
      return this.sendJson(response, 200, await this.catalog.getTop(genre, limit));
    }

    const coverMatch = url.pathname.match(/^\/cover\/([a-f0-9]{12})$/);
    if (request.method === 'GET' && coverMatch) {
      const cover = await this.coverService.getCover(coverMatch[1]);
      if (!cover) {
        response.writeHead(404);
        return response.end('Cover not found');
      }
      response.writeHead(200, { 'Content-Type': cover.mime });
      return response.end(cover.buffer);
    }

    response.writeHead(404);
    response.end('Not found');
  }
}
