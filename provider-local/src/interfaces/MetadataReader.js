// Responsabilité : définir l'interface de lecture des métadonnées musicales.
export default class MetadataReader {
  async read(filePath) {
    throw new Error('À implémenter');
  }
}
