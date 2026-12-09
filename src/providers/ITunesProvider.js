// Responsabilité : récupérer et transformer les chansons XML d'iTunes.
// Protected Variations : les changements de format iTunes restent dans cette classe.
const Provider = require('./Provider');
const { decode } = require('../utils/xml');

class ITunesProvider extends Provider {
  getLabel() {
    return 'iTunes (XML)';
  }

  getGenres() {
    return {
      0: 'Tous',
      14: 'Pop',
      18: 'Hip-Hop / Rap',
      21: 'Rock',
      17: 'Dance',
      15: 'R&B / Soul',
      2: 'Blues',
      11: 'Jazz',
      12: 'Latin',
      20: 'Alternative',
    };
  }

  async fetchTop(genre, limit) {
    const genrePath = genre !== '0' ? `/genre=${genre}` : '';
    const url = `https://itunes.apple.com/us/rss/topsongs/limit=${limit}${genrePath}/xml`;
    const response = await fetch(url, { headers: { 'User-Agent': 'top10-music/1.0' } });
    if (!response.ok) throw new Error(`Le fournisseur a répondu ${response.status}`);

    const xml = await response.text();
    return xml.split('<entry>').slice(1).map((entry) => {
      const match = (regex) => (entry.match(regex) || [])[1] || '';
      const images = [...entry.matchAll(/<im:image[^>]*>([^<]*)<\/im:image>/g)]
        .map((image) => image[1]);
      return {
        title: decode(match(/<im:name>([^<]*)<\/im:name>/)),
        artist: decode(match(/<im:artist[^>]*>([^<]*)<\/im:artist>/)),
        image: images[images.length - 1] || '',
        link: decode(match(/<link[^>]*rel="alternate"[^>]*href="([^"]*)"/)),
      };
    }).slice(0, limit);
  }
}

module.exports = ITunesProvider;
