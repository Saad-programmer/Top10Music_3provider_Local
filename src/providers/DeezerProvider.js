// Responsabilité : récupérer et transformer les chansons JSON de Deezer.
// Protected Variations : les changements de format Deezer restent dans cette classe.
const Provider = require('./Provider');

class DeezerProvider extends Provider {
  getLabel() {
    return 'Deezer (JSON)';
  }

  getGenres() {
    return {
      0: 'Tous',
      132: 'Pop',
      116: 'Rap / Hip-Hop',
      152: 'Rock',
      113: 'Dance',
      165: 'R&B',
      129: 'Jazz',
      144: 'Reggae',
      464: 'Metal',
      85: 'Alternative',
    };
  }

  async fetchTop(genre, limit) {
    const url = `https://api.deezer.com/chart/${genre}/tracks?limit=${limit}`;
    const response = await fetch(url, { headers: { 'User-Agent': 'top10-music/1.0' } });
    if (!response.ok) throw new Error(`Le fournisseur a répondu ${response.status}`);

    const data = JSON.parse(await response.text());
    return data.data.slice(0, limit).map((track) => ({
      title: track.title,
      artist: track.artist.name,
      image: track.album.cover_medium,
      link: track.link,
    }));
  }
}

module.exports = DeezerProvider;
