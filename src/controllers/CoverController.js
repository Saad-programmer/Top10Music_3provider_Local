// Responsabilité : transférer au navigateur une pochette fournie par provider-local.
// GRASP Controller : gère uniquement la requête HTTP et délègue le stockage au service distant.
class CoverController {
  constructor(localProviderUrl = process.env.LOCAL_PROVIDER_URL || 'http://provider-local:4000') {
    this.localProviderUrl = localProviderUrl.replace(/\/+$/, '');
  }

  async handle(request, response, url, params) {
    const id = params.id || '';
    if (request.method !== 'GET' || !/^[a-f0-9]{12}$/.test(id)) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    try {
      const coverResponse = await fetch(`${this.localProviderUrl}/cover/${id}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (!coverResponse.ok) {
        response.writeHead(coverResponse.status === 404 ? 404 : 502);
        response.end('Cover not found');
        return;
      }

      response.writeHead(200, {
        'Content-Type': coverResponse.headers.get('content-type') || 'application/octet-stream',
      });
      response.end(Buffer.from(await coverResponse.arrayBuffer()));
    } catch (error) {
      response.writeHead(error.name === 'TimeoutError' ? 504 : 502);
      response.end('Provider local indisponible');
    }
  }
}

module.exports = CoverController;
