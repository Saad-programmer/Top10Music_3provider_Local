// Responsabilité : conserver les pochettes en mémoire et les retrouver par identifiant.
import CoverService from '../interfaces/CoverService.js';

export default class LocalCoverService extends CoverService {
  constructor() {
    super();
    this.covers = new Map();
  }

  saveCover(id, cover) {
    if (cover) this.covers.set(id, cover);
    else this.covers.delete(id);
  }

  async getCover(id) {
    return this.covers.get(id) || null;
  }
}
