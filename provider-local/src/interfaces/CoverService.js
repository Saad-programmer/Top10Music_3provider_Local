// Responsabilité : définir l'interface de lecture des pochettes par identifiant.
export default class CoverService {
  saveCover(id, cover) {
    throw new Error('À implémenter');
  }

  async getCover(id) {
    throw new Error('À implémenter');
  }
}
