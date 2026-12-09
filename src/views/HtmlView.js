// Responsabilité : transformer les données en une page HTML.
// Pure Fabrication : sépare le rendu de la logique HTTP et des fournisseurs.
const { esc } = require('../utils/html');

class HtmlView {
  constructor(registry) {
    this.registry = registry;
  }

  page(providerName, genre, tracks, error) {
    const options = (values, selected) => Object.entries(values)
      .map(([key, value]) => `<option value="${esc(key)}"${String(key) === String(selected) ? ' selected' : ''}>${esc(value)}</option>`)
      .join('');
    const providerOptions = Object.fromEntries(this.registry.names().map((name) => [
      name,
      this.registry.get(name).getLabel(),
    ]));
    const provider = this.registry.get(providerName);
    const trackList = tracks
      ? `<ol>${tracks.map((track) => `<li>${track.image ? `<img src="${esc(track.image)}" alt="">` : ''}<div>${track.link ? `<a href="${esc(track.link)}" target="_blank" rel="noopener">${esc(track.title)}</a>` : esc(track.title)}<br><small>${esc(track.artist)}</small></div></li>`).join('')}</ol>`
      : '';

    return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Top 10 Music</title>
<style>
body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem;background:#111;color:#eee}
form{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.5rem}
select,button{padding:.5rem;border-radius:6px;border:1px solid #444;background:#222;color:#eee}
ol{padding:0;list-style:none;counter-reset:n}
li{counter-increment:n;display:flex;gap:1rem;align-items:center;padding:.5rem;border-bottom:1px solid #333}
li::before{content:counter(n);font-size:1.4rem;width:1.8rem;color:#f5a623}
img{width:56px;height:56px;border-radius:6px}a{color:#8cf;text-decoration:none}.err{color:#f66}
</style></head><body>
<h1>🎵 Top 10 Music</h1>
<form method="GET" action="/">
  <select name="provider" onchange="this.form.submit()">${options(providerOptions, providerName)}</select>
  <select name="genre" onchange="this.form.submit()">${options(provider.getGenres(), genre)}</select>
  <button>Afficher</button>
</form>
${error ? `<p class="err">Erreur : ${esc(error)}</p>` : ''}${trackList}
</body></html>`;
  }
}

module.exports = HtmlView;
