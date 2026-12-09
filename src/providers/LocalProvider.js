// Responsabilité : récupérer les morceaux et les genres du provider HTTP local.
// Protected Variations : le front ne connaît ni le stockage MP3 ni le format de ses tags.
const Provider = require('./Provider');

class LocalProvider extends Provider {
  constructor(baseUrl = process.env.LOCAL_PROVIDER_URL || 'http://provider-local:4000') {
    super();
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.genres = { 0: 'Tous' };
  }

  getLabel() {
    return 'Local';
  }

  getGenres() {
    return this.genres;
  }

  async fetchTop(genre, limit) {
    const signal = AbortSignal.timeout(3000);
    const genresResponse = await fetch(`${this.baseUrl}/genres`, { signal });
    if (!genresResponse.ok) throw new Error(`Provider local : HTTP ${genresResponse.status}`);
    this.genres = await genresResponse.json();

    const selectedGenre = Object.hasOwn(this.genres, genre) ? genre : '0';
    const query = new URLSearchParams({ genre: selectedGenre, limit: String(limit) });
    const response = await fetch(`${this.baseUrl}/top?${query}`, { signal });
    if (!response.ok) throw new Error(`Provider local : HTTP ${response.status}`);

    const tracks = await response.json();
    if (!Array.isArray(tracks)) throw new Error('Réponse invalide du provider local.');
    return tracks.map((track) => ({
      title: String(track.title),
      artist: String(track.artist),
      image: /^[a-f0-9]{12}$/.test(track.image) ? `/cover/${track.image}` : '',
      link: String(track.link || ''),
    }));
  }
}

module.exports = LocalProvider;
