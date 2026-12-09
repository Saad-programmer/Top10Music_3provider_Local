// Responsabilité : associer une méthode et une URL à un controller.
// Pure Fabrication : sépare la sélection de route du traitement de la page.
class Router {
  constructor() {
    this.routes = [];
  }

  add(method, path, controller) {
    const parameterNames = [];
    const pathParts = path.split('/').filter(Boolean).map((part) => {
      if (part.startsWith(':')) {
        parameterNames.push(part.slice(1));
        return '([^/]+)';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    });
    const expression = pathParts.length
      ? new RegExp(`^/${pathParts.join('/')}$`)
      : /^\/$/;
    this.routes.push({ method, expression, parameterNames, controller });
  }

  async handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const route = this.routes.find((item) => item.method === req.method && item.expression.test(url.pathname));
    if (!route) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const match = url.pathname.match(route.expression);
    const params = Object.fromEntries(route.parameterNames.map((name, index) => [name, match[index + 1]]));
    await route.controller.handle(req, res, url, params);
  }
}

module.exports = Router;
