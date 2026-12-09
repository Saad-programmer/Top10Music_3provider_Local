// Responsabilité : posséder le catalogue local et construire ses genres et ses morceaux.
// Information Expert : cette classe connaît les tags, les identifiants et les dates des fichiers.
// Low Coupling : reçoit uniquement les interfaces scanner, lecteur de tags et service de pochettes.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export default class LocalCatalog {
  constructor(scanner, metadataReader, coverService, logger = console) {
    this.scanner = scanner;
    this.metadataReader = metadataReader;
    this.coverService = coverService;
    this.logger = logger;
    this.catalogPromise = null;
  }

  genreId(genre) {
    return crypto.createHash('sha1')
      .update(genre.trim().toLocaleLowerCase('fr'))
      .digest('hex')
      .slice(0, 12);
  }

  async load() {
    if (this.catalogPromise) return this.catalogPromise;

    this.catalogPromise = (async () => {
      const filePaths = await this.scanner.listMp3();
      const tracks = [];

      for (const filePath of filePaths) {
        try {
          const [metadata, stat] = await Promise.all([
            this.metadataReader.read(filePath),
            fs.stat(filePath),
          ]);
          const id = crypto.createHash('sha1')
            .update(path.resolve(filePath))
            .digest('hex')
            .slice(0, 12);
          const genreId = metadata.genre ? this.genreId(metadata.genre) : '';

          this.coverService.saveCover(id, metadata.cover);
          tracks.push({ id, genreId, ...metadata, modifiedAt: stat.mtimeMs });
        } catch (error) {
          this.logger.warn(`Fichier MP3 ignoré (${path.basename(filePath)}) : ${error.message}`);
        }
      }

      return tracks;
    })();

    try {
      return await this.catalogPromise;
    } catch (error) {
      this.catalogPromise = null;
      throw error;
    }
  }

  async getGenres() {
    const genres = { 0: 'Tous' };
    for (const track of await this.load()) {
      if (track.genre && track.genreId) genres[track.genreId] = track.genre;
    }
    return genres;
  }

  async getTop(genre, limit) {
    const tracks = await this.load();
    const validGenres = await this.getGenres();
    const selectedGenre = Object.hasOwn(validGenres, genre) ? genre : '0';

    return tracks
      .filter((track) => selectedGenre === '0' || track.genreId === selectedGenre)
      .sort((a, b) => b.modifiedAt - a.modifiedAt)
      .slice(0, limit)
      .map((track) => ({
        title: track.title,
        artist: track.artist,
        image: track.cover ? track.id : '',
        link: '',
      }));
  }
}
