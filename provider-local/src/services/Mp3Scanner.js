// Responsabilité : parcourir la bibliothèque et trouver uniquement les fichiers MP3.
import fs from 'node:fs/promises';
import path from 'node:path';
import LibraryScanner from '../interfaces/LibraryScanner.js';

export default class Mp3Scanner extends LibraryScanner {
  constructor(rootDirectory) {
    super();
    this.rootDirectory = rootDirectory;
  }

  async listMp3() {
    const files = [];
    const directories = [this.rootDirectory];

    while (directories.length > 0) {
      const directory = directories.pop();
      const entries = await fs.readdir(directory, { withFileTypes: true });

      for (const entry of entries) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          directories.push(entryPath);
        } else if (entry.isFile() && path.extname(entry.name).toLowerCase() === '.mp3') {
          files.push(entryPath);
        }
      }
    }

    return files;
  }
}
