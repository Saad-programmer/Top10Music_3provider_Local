// Responsabilité : définir l'interface commune à tous les fournisseurs.
// Polymorphism et Protected Variations : le serveur utilise cette interface,
// même si le format des données change selon le fournisseur.
/** @typedef {{ title: string, artist: string, image: string, link: string }} Track */
class Provider {
  getLabel() {
    throw new Error('À implémenter');
  }

  getGenres() {
    throw new Error('À implémenter');
  }

  async fetchTop(genre, limit) {
    throw new Error('À implémenter');
  }
}

module.exports = Provider;
