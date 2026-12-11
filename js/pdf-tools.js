/* PDF Tools - using pdf-lib */
const { PDFDocument } = PDFLib;

function setupDropzone(dropzoneId, inputId, onFiles) {
  const dz = document.getElementById(dropzoneId);
  const input = document.getElementById(inputId);
  if (!dz || !input) return;

  dz.addEventListener('click', () => input.click());
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    dz.classList.remove('dragover');
    if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
  });
  input.addEventListener('change', () => {
    if (input.files.length) onFiles(input.files);
  });
}

function incrementStat(key) {
  const stats = JSON.parse(localStorage.getItem('hujjatchi_stats') || '{}');
  stats[key] = (stats[key] || 0) + 1;
  stats.docs = (stats.docs || 0) + 1;
  localStorage.setItem('hujjatchi_stats', JSON.stringify(stats));
}

// Tabs
document.querySelectorAll('#pdfTabs .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#pdfTabs .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    tab.classList.add('active');
    const panel = document.getElementById('panel-' + tab.dataset.tab);
    if (panel) panel.classList.remove('hidden');
  });
});

// Hash navigation
if (location.hash) {
  const tab = document.querySelector(`#pdfTabs .tab[data-tab="${location.hash.slice(1)}"]`);
  if (tab) tab.click();
}

// ===== MERGE =====
let mergeFiles = [];

setupDropzone('mergeDropzone', 'mergeInput', (files) => {
  Array.from(files).forEach(f => {
    if (f.type === 'application/pdf' || f.name.endsWith('.pdf')) {
      mergeFiles.push(f);
    }
  });
  renderMergeList();
});

function renderMergeList() {
  const list = document.getElementById('mergeFileList');
  list.innerHTML = mergeFiles.map((f, i) => `
    <li class="file-item">
      <span class="name">${i + 1}. ${f.name}</span>
      <button class="btn btn-sm btn-secondary" onclick="removeMergeFile(${i})">✕</button>
    </li>
  `).join('');
}

window.removeMergeFile = (i) => {
  mergeFiles.splice(i, 1);
  renderMergeList();
};

document.getElementById('mergeClear')?.addEventListener('click', () => {
  mergeFiles = [];
  renderMergeList();
  document.getElementById('mergeInput').value = '';
});

document.getElementById('mergeBtn')?.addEventListener('click', async () => {
  if (mergeFiles.length < 2) {
    showToast(t('error') + ': min 2 PDF', 'error');
    return;
  }
  const progress = document.getElementById('mergeProgress');
  progress.classList.remove('hidden');
  progress.querySelector('.fill').style.width = '20%';
  try {
    const merged = await PDFDocument.create();
    for (let i = 0; i < mergeFiles.length; i++) {
      const bytes = await readFileAsArrayBuffer(mergeFiles[i]);
      const doc = await PDFDocument.load(bytes);
      const pages = await merged.copyPages(doc, doc.getPageIndices());
      pages.forEach(p => merged.addPage(p));
      progress.querySelector('.fill').style.width = `${20 + (i + 1) / mergeFiles.length * 70}%`;
    }
    const out = await merged.save();
    progress.querySelector('.fill').style.width = '100%';
    downloadBlob(new Blob([out], { type: 'application/pdf' }), 'merged.pdf');
    showToast(t('success'), 'success');
    incrementStat('pdf');
  } catch (e) {
    console.error(e);
    showToast(t('error'), 'error');
  }
  setTimeout(() => progress.classList.add('hidden'), 800);
});

// ===== SPLIT =====
let splitFile = null;

setupDropzone('splitDropzone', 'splitInput', async (files) => {
  splitFile = files[0];
  try {
    const bytes = await readFileAsArrayBuffer(splitFile);
    const doc = await PDFDocument.load(bytes);
    document.getElementById('splitInfo').textContent = `${splitFile.name} — ${doc.getPageCount()} pages`;
  } catch {
    document.getElementById('splitInfo').textContent = splitFile.name;
  }
});

document.getElementById('splitClear')?.addEventListener('click', () => {
  splitFile = null;
  document.getElementById('splitInfo').textContent = '';
  document.getElementById('splitInput').value = '';
});

document.getElementById('splitBtn')?.addEventListener('click', async () => {
  if (!splitFile) {
    showToast(t('error'), 'error');
    return;
  }
  try {
    const bytes = await readFileAsArrayBuffer(splitFile);
    const src = await PDFDocument.load(bytes);
    const count = src.getPageCount();
    // For simplicity, download first page as example; full multi-download via separate files
    for (let i = 0; i < count; i++) {
      const outDoc = await PDFDocument.create();
      const [page] = await outDoc.copyPages(src, [i]);
      outDoc.addPage(page);
      const out = await outDoc.save();
      downloadBlob(new Blob([out], { type: 'application/pdf' }), `page-${i + 1}.pdf`);
    }
    showToast(t('success') + ` (${count})`, 'success');
    incrementStat('pdf');
  } catch (e) {
    console.error(e);
    showToast(t('error'), 'error');
  }
});

// ===== COMPRESS =====
let compressFile = null;

setupDropzone('compressDropzone', 'compressInput', (files) => {
  compressFile = files[0];
  document.getElementById('compressInfo').textContent = `${compressFile.name} (${(compressFile.size / 1024).toFixed(1)} KB)`;
});

document.getElementById('compressClear')?.addEventListener('click', () => {
  compressFile = null;
  document.getElementById('compressInfo').textContent = '';
  document.getElementById('compressInput').value = '';
});

document.getElementById('compressBtn')?.addEventListener('click', async () => {
  if (!compressFile) {
    showToast(t('error'), 'error');
    return;
  }
  try {
    const bytes = await readFileAsArrayBuffer(compressFile);
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    // Basic recompress by re-saving
    const out = await doc.save({ useObjectStreams: true });
    const blob = new Blob([out], { type: 'application/pdf' });
    downloadBlob(blob, 'compressed.pdf');
    const ratio = ((1 - blob.size / compressFile.size) * 100).toFixed(1);
    showToast(`${t('success')} (${ratio}%)`, 'success');
    incrementStat('pdf');
  } catch (e) {
    console.error(e);
    showToast(t('error'), 'error');
  }
});

// ===== REORDER =====
let reorderFile = null;
let reorderPageCount = 0;

setupDropzone('reorderDropzone', 'reorderInput', async (files) => {
  reorderFile = files[0];
  try {
    const bytes = await readFileAsArrayBuffer(reorderFile);
    const doc = await PDFDocument.load(bytes);
    reorderPageCount = doc.getPageCount();
    document.getElementById('reorderInfo').textContent = `${reorderFile.name} — ${reorderPageCount} pages`;
    document.getElementById('reorderOrder').placeholder = Array.from({ length: reorderPageCount }, (_, i) => i + 1).join(',');
  } catch {
    document.getElementById('reorderInfo').textContent = reorderFile.name;
  }
});

document.getElementById('reorderClear')?.addEventListener('click', () => {
  reorderFile = null;
  reorderPageCount = 0;
  document.getElementById('reorderInfo').textContent = '';
  document.getElementById('reorderOrder').value = '';
  document.getElementById('reorderInput').value = '';
});

document.getElementById('reorderBtn')?.addEventListener('click', async () => {
  if (!reorderFile) {
    showToast(t('error'), 'error');
    return;
  }
  const orderStr = document.getElementById('reorderOrder').value.trim();
  if (!orderStr) {
    showToast(t('error'), 'error');
    return;
  }
  try {
    const order = orderStr.split(/[,\s]+/).map(n => parseInt(n, 10) - 1);
    if (order.some(i => isNaN(i) || i < 0 || i >= reorderPageCount)) {
      showToast(t('error') + ': invalid order', 'error');
      return;
    }
    const bytes = await readFileAsArrayBuffer(reorderFile);
    const src = await PDFDocument.load(bytes);
    const outDoc = await PDFDocument.create();
    const pages = await outDoc.copyPages(src, order);
    pages.forEach(p => outDoc.addPage(p));
    const out = await outDoc.save();
    downloadBlob(new Blob([out], { type: 'application/pdf' }), 'reordered.pdf');
    showToast(t('success'), 'success');
    incrementStat('pdf');
  } catch (e) {
    console.error(e);
    showToast(t('error'), 'error');
  }
});
