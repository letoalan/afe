/* ============================================================================
 * Fichier : gen/ui-controller.js
 * Rôle    : Pilote le formulaire charte, les listes et l'export ZIP.
 * ============================================================================ */

(function (global) {
  'use strict';

  const CP = global.GenCharterParser;
  const SP = global.GenStoryMapParser;
  const BB = global.GenBundleBuilder;
  const FI = global.GenFileIngestor;

  const ctx = {
    state: {
      charter: JSON.parse(JSON.stringify(CP.DEFAULT_CHARTER)),
      hasExplicitCharter: false,
      articles: [],
      photos: [],
      logos: { primary: null, light: null, dark: null },
      heroPhotoId: null,
      options: { cleanBoilerplate: true, trimLogo: true, includeMap: true, maxLinesPerFile: 200 },
      lastBundle: null
    },
    photoByHash: new Map(),
    photoByName: new Map()
  };

  /** Affiche un message d'état dans le bandeau d'information. */
  function setStatus(msg) {
    const bar = document.getElementById('status-bar');
    bar.textContent = msg;
    bar.classList.add('is-visible');
  }

  /** Normalise un code hexadécimal sur 6 caractères. */
  function normalizeHex(val, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(val || '') ? val : fallback;
  }

  /** Copie les valeurs de la charte active vers les champs du formulaire. */
  function syncCharterToForm() {
    const c = ctx.state.charter;
    document.getElementById('ch-name').value = c.project.name || '';
    document.getElementById('ch-values').value = c.project.values || '';
    document.getElementById('ch-desc').value = c.project.description || '';
    document.getElementById('ch-primary').value = normalizeHex(c.colors.primary, '#327845');
    document.getElementById('ch-primary-hex').value = c.colors.primary || '#327845';
    document.getElementById('ch-secondary').value = normalizeHex(c.colors.secondary, '#8C5C32');
    document.getElementById('ch-secondary-hex').value = c.colors.secondary || '#8C5C32';
    document.getElementById('ch-text').value = normalizeHex(c.colors.text, '#253D2C');
    document.getElementById('ch-text-hex').value = c.colors.text || '#253D2C';
    document.getElementById('ch-surface').value = normalizeHex(c.colors.surface, '#F3F4F4');
    document.getElementById('ch-surface-hex').value = c.colors.surface || '#F3F4F4';
    document.getElementById('ch-font-h').value = c.typography.heading.family || 'Apple Chancery';
    document.getElementById('ch-font-b').value = c.typography.body.family || 'Bodoni';
  }

  /** Met à jour les listes d'articles, logos et miniatures photo. */
  function renderLists() {
    const st = ctx.state;
    const artList = document.getElementById('articles-list');
    document.getElementById('articles-count').textContent = st.articles.length;
    artList.innerHTML = st.articles.length ? '' : '<p class="empty-hint">Aucun article importé.</p>';
    st.articles.forEach((art, idx) => {
      const row = document.createElement('div'); row.className = 'item-row';
      const inp = document.createElement('input'); inp.type = 'text'; inp.value = art.title;
      inp.addEventListener('change', () => { art.title = inp.value; rebuildPreview(); });
      const btns = document.createElement('div'); btns.className = 'mini-btns';
      const mk = (lbl, dis, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mini-btn'; b.textContent = lbl; b.disabled = dis; b.onclick = fn; return b; };
      btns.append(
        mk('↑', idx === 0, () => { [st.articles[idx - 1], st.articles[idx]] = [st.articles[idx], st.articles[idx - 1]]; renderLists(); rebuildPreview(); }),
        mk('↓', idx === st.articles.length - 1, () => { [st.articles[idx + 1], st.articles[idx]] = [st.articles[idx], st.articles[idx + 1]]; renderLists(); rebuildPreview(); }),
        mk('✕', false, () => { st.articles.splice(idx, 1); renderLists(); rebuildPreview(); })
      );
      row.append(inp, btns); artList.appendChild(row);
    });

    const activeLogos = ['primary', 'dark', 'light'].filter((k) => !!st.logos[k]);
    document.getElementById('logos-summary').innerHTML = activeLogos.length ? `Logos actifs : <strong>${activeLogos.join(', ')}</strong>` : 'Aucun logo détecté.';

    const pGrid = document.getElementById('photos-grid');
    document.getElementById('photos-count').textContent = st.photos.length;
    pGrid.innerHTML = st.photos.length ? '' : '<p class="empty-hint">Aucune photo disponible.</p>';
    st.photos.forEach((p, idx) => {
      const card = document.createElement('div'); card.className = 'photo-card' + (st.heroPhotoId === p.id ? ' is-hero' : '');
      const img = document.createElement('img'); img.src = p.blobUrl; img.alt = p.name;
      const body = document.createElement('div'); body.className = 'photo-card-body';
      const dim = document.createElement('div'); dim.textContent = `${p.width}×${p.height}`;
      const acts = document.createElement('div'); acts.className = 'photo-card-actions';
      const hBtn = document.createElement('button'); hBtn.type = 'button'; hBtn.className = 'mini-btn';
      hBtn.textContent = st.heroPhotoId === p.id ? '★ Header' : 'Header';
      hBtn.onclick = () => { st.heroPhotoId = p.id; renderLists(); rebuildPreview(); };
      const dBtn = document.createElement('button'); dBtn.type = 'button'; dBtn.className = 'mini-btn'; dBtn.textContent = '✕';
      dBtn.onclick = () => { st.photos.splice(idx, 1); if (st.heroPhotoId === p.id) st.heroPhotoId = st.photos[0]?.id || null; renderLists(); rebuildPreview(); };
      acts.append(hBtn, dBtn); body.append(dim, acts); card.append(img, body); pGrid.appendChild(card);
    });
  }

  /** Régénère le bundle exportable et actualise l'aperçu en direct. */
  function rebuildPreview() {
    const st = ctx.state;
    const frame = document.getElementById('preview-frame');
    const meta = document.getElementById('preview-meta');
    const expBtn = document.getElementById('btn-export-zip');
    const openBtn = document.getElementById('btn-open-tab');
    if (!st.articles.length && !st.photos.length) {
      frame.srcdoc = '<div style="font-family:sans-serif;padding:40px;color:#55685a;">Importez un JSON ou HTML pour prévisualiser.</div>';
      meta.textContent = 'En attente de contenus…'; expBtn.disabled = true; openBtn.disabled = true; st.lastBundle = null; return;
    }
    const bundle = BB.generateStaticSiteBundle(st);
    st.lastBundle = bundle;
    frame.srcdoc = bundle.previewHtml;
    const maxFound = Math.max(...bundle.textFilesSummary.map((f) => f.lines));
    meta.textContent = `${bundle.textFilesSummary.length} fichiers code/wiki (max ${maxFound} l.) · ${bundle.assetCount} média(s)`;
    expBtn.disabled = false; openBtn.disabled = false;
  }

  /** Traite un lot de fichiers et rafraîchit l'interface. */
  async function onFilesPicked(files) {
    if (!files || !files.length) return;
    setStatus(`Traitement de ${files.length} fichier(s) en cours…`);
    await FI.ingestFileList(ctx, files);
    syncCharterToForm();
    renderLists();
    rebuildPreview();
    setStatus(`Import terminé : ${ctx.state.articles.length} article(s), ${ctx.state.photos.length} photo(s).`);
  }

  /** Branche tous les écouteurs DOM au démarrage. */
  function initUi() {
    const st = ctx.state;
    const bindCol = (pId, hId, key) => {
      const p = document.getElementById(pId), h = document.getElementById(hId);
      p.addEventListener('input', () => { h.value = p.value; st.charter.colors[key] = p.value; rebuildPreview(); });
      h.addEventListener('change', () => { if (/^#[0-9a-fA-F]{6}$/.test(h.value.trim())) { p.value = h.value.trim(); st.charter.colors[key] = p.value; rebuildPreview(); } });
    };
    bindCol('ch-primary', 'ch-primary-hex', 'primary'); bindCol('ch-secondary', 'ch-secondary-hex', 'secondary');
    bindCol('ch-text', 'ch-text-hex', 'text'); bindCol('ch-surface', 'ch-surface-hex', 'surface');

    document.getElementById('ch-name').addEventListener('input', (e) => { st.charter.project.name = e.target.value; rebuildPreview(); });
    document.getElementById('ch-values').addEventListener('input', (e) => { st.charter.project.values = e.target.value; rebuildPreview(); });
    document.getElementById('ch-desc').addEventListener('input', (e) => { st.charter.project.description = e.target.value; rebuildPreview(); });
    document.getElementById('ch-font-h').addEventListener('input', (e) => { st.charter.typography.heading.family = e.target.value; rebuildPreview(); });
    document.getElementById('ch-font-b').addEventListener('input', (e) => { st.charter.typography.body.family = e.target.value; rebuildPreview(); });
    document.getElementById('opt-clean').addEventListener('change', (e) => { st.options.cleanBoilerplate = e.target.checked; rebuildPreview(); });
    document.getElementById('opt-trim-logo').addEventListener('change', (e) => { st.options.trimLogo = e.target.checked; });
    document.getElementById('opt-map').addEventListener('change', (e) => { st.options.includeMap = e.target.checked; rebuildPreview(); });
    document.getElementById('opt-max-lines').addEventListener('change', (e) => {
      st.options.maxLinesPerFile = Math.max(60, Math.min(200, Number(e.target.value) || 200));
      e.target.value = st.options.maxLinesPerFile; rebuildPreview();
    });

    const dz = document.getElementById('dropzone'), inf = document.getElementById('input-files'), ind = document.getElementById('input-folder');
    document.getElementById('btn-pick-files').addEventListener('click', () => inf.click());
    document.getElementById('btn-pick-folder').addEventListener('click', () => ind.click());
    inf.addEventListener('change', (e) => { onFilesPicked(e.target.files); e.target.value = ''; });
    ind.addEventListener('change', (e) => { onFilesPicked(e.target.files); e.target.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('is-dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('is-dragover'); }));
    dz.addEventListener('drop', (e) => { if (e.dataTransfer?.files?.length) onFilesPicked(e.dataTransfer.files); });

    document.getElementById('btn-refresh').addEventListener('click', rebuildPreview);
    document.getElementById('btn-open-tab').addEventListener('click', () => {
      if (st.lastBundle) window.open(URL.createObjectURL(new Blob([st.lastBundle.previewHtml], { type: 'text/html;charset=utf-8' })), '_blank');
    });
    document.getElementById('btn-export-zip').addEventListener('click', () => {
      if (!st.lastBundle) return;
      const zipBlob = global.SimpleZip.buildZipBlob(st.lastBundle.zipEntries);
      const a = document.createElement('a'); a.href = URL.createObjectURL(zipBlob);
      a.download = `${SP.slugify(st.charter.project.name)}-site.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      setStatus(`Archive ${a.download} générée (${(zipBlob.size / 1024).toFixed(0)} Ko).`);
    });
    document.getElementById('btn-reset').addEventListener('click', () => {
      st.charter = JSON.parse(JSON.stringify(CP.DEFAULT_CHARTER)); st.hasExplicitCharter = false;
      st.articles = []; st.photos = []; st.logos = { primary: null, light: null, dark: null };
      st.heroPhotoId = null; ctx.photoByHash.clear(); ctx.photoByName.clear();
      document.getElementById('status-bar').classList.remove('is-visible');
      syncCharterToForm(); renderLists(); rebuildPreview();
    });

    syncCharterToForm(); rebuildPreview();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUi); else initUi();
})(window);
