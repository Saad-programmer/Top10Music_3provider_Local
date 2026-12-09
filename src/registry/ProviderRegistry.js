// Responsabilité : retrouver les fournisseurs et valider leurs genres.
// Pure Fabrication : cette classe technique centralise l'accès aux providers.
class ProviderRegistry {
  constructor() {
    this.providers = new Map();
  }

  add(name, provider) {
    this.providers.set(name, provider);
  }

  get(name) {
    return this.providers.get(name) || this.providers.get('deezer');
  }

  names() {
    return [...this.providers.keys()];
  }

  normalizeGenre(name, genre) {
    const provider = this.get(name);
    const genres = provider.getGenres();
    return Object.hasOwn(genres, genre) ? genre : '0';
  }
}

module.exports = ProviderRegistry;
