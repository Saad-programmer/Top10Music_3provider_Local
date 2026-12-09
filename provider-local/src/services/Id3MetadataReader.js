// Responsabilité : lire les tags ID3 et la pochette d'un fichier MP3.
import { parseFile } from 'music-metadata';
import path from 'node:path';
import MetadataReader from '../interfaces/MetadataReader.js';

export default class Id3MetadataReader extends MetadataReader {
  async read(filePath) {
    const metadata = await parseFile(filePath, { duration: false });
    const picture = metadata.common.picture?.[0];

    return {
      title: metadata.common.title || path.basename(filePath, path.extname(filePath)),
      artist: metadata.common.artist || 'Artiste inconnu',
      genre: metadata.common.genre?.[0] || '',
      cover: picture
        ? { mime: picture.format, buffer: picture.data }
        : null,
    };
  }
}
