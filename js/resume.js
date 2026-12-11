/* Resume Builder */
let experiences = [];
let educations = [];

function updatePreview() {
  document.getElementById('pName').textContent = document.getElementById('rName').value || 'Ismingiz';
  document.getElementById('pTitle').textContent = document.getElementById('rTitle').value || 'Lavozim';
  const email = document.getElementById('rEmail').value;
  const phone = document.getElementById('rPhone').value;
  const loc = document.getElementById('rLocation').value;
  document.getElementById('pContact').textContent = [email, phone, loc].filter(Boolean).join(' · ');

  const summary = document.getElementById('rSummary').value;
  document.getElementById('pSummary').textContent = summary;
  document.getElementById('pSummaryBlock').style.display = summary ? 'block' : 'none';

  const expEl = document.getElementById('pExp');
  expEl.innerHTML = experiences.map(e => `
    <div style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <strong style="color:#0f172a">${e.position || ''}</strong>
        <span style="color:#64748b;font-size:0.85rem">${e.start || ''} – ${e.end || ''}</span>
      </div>
      <div style="color:#635BFF;font-size:0.9rem">${e.company || ''}</div>
      <p style="color:#475569;font-size:0.875rem;margin-top:0.25rem">${e.desc || ''}</p>
    </div>
  `).join('');
  document.getElementById('pExpBlock').style.display = experiences.length ? 'block' : 'none';

  const eduEl = document.getElementById('pEdu');
  eduEl.innerHTML = educations.map(e => `
    <div style="margin-bottom:0.75rem">
      <div style="display:flex;justify-content:space-between">
        <strong style="color:#0f172a">${e.school || ''}</strong>
        <span style="color:#64748b;font-size:0.85rem">${e.start || ''} – ${e.end || ''}</span>
      </div>
      <div style="color:#475569;font-size:0.9rem">${e.degree || ''}</div>
    </div>
  `).join('');
  document.getElementById('pEduBlock').style.display = educations.length ? 'block' : 'none';

  const skills = document.getElementById('rSkills').value;
  const langs = document.getElementById('rLangs').value;
  document.getElementById('pSkills').textContent = skills ? 'Skills: ' + skills : '';
  document.getElementById('pLangs').textContent = langs ? 'Languages: ' + langs : '';
  document.getElementById('pSkillsBlock').style.display = (skills || langs) ? 'block' : 'none';
}

// Live update
['rName','rTitle','rEmail','rPhone','rLocation','rSummary','rSkills','rLangs'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', updatePreview);
});

// Tabs
document.querySelectorAll('#resumeTabs .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#resumeTabs .tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    ['personal','experience','education','skills'].forEach(k => {
      const el = document.getElementById('form-' + k);
      if (el) el.classList.toggle('hidden', k !== tab.dataset.tab);
    });
  });
});

function renderExpForms() {
  const list = document.getElementById('expList');
  list.innerHTML = experiences.map((e, i) => `
    <div class="card" style="padding:1rem;margin-bottom:0.75rem">
      <div class="form-group">
        <label class="form-label" data-i18n="position">Lavozim</label>
        <input class="form-control" value="${e.position || ''}" oninput="experiences[${i}].position=this.value;updatePreview()">
      </div>
      <div class="form-group">
        <label class="form-label" data-i18n="company">Kompaniya</label>
        <input class="form-control" value="${e.company || ''}" oninput="experiences[${i}].company=this.value;updatePreview()">
      </div>
      <div class="flex gap-2">
        <div class="form-group" style="flex:1">
          <label class="form-label" data-i18n="start_date">Boshlanish</label>
          <input class="form-control" value="${e.start || ''}" oninput="experiences[${i}].start=this.value;updatePreview()">
        </div>
        <div class="form-group" style="flex:1">
          <label class="form-label" data-i18n="end_date">Tugash</label>
          <input class="form-control" value="${e.end || ''}" oninput="experiences[${i}].end=this.value;updatePreview()">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" data-i18n="description">Tavsif</label>
        <textarea class="form-control" rows="2" oninput="experiences[${i}].desc=this.value;updatePreview()">${e.desc || ''}</textarea>
      </div>
      <button class="btn btn-sm btn-secondary" onclick="experiences.splice(${i},1);renderExpForms();updatePreview()">✕</button>
    </div>
  `).join('');
}

function renderEduForms() {
  const list = document.getElementById('eduList');
  list.innerHTML = educations.map((e, i) => `
    <div class="card" style="padding:1rem;margin-bottom:0.75rem">
      <div class="form-group">
        <label class="form-label" data-i18n="school">O'quv yurti</label>
        <input class="form-control" value="${e.school || ''}" oninput="educations[${i}].school=this.value;updatePreview()">
      </div>
      <div class="form-group">
        <label class="form-label" data-i18n="degree">Daraja</label>
        <input class="form-control" value="${e.degree || ''}" oninput="educations[${i}].degree=this.value;updatePreview()">
      </div>
      <div class="flex gap-2">
        <div class="form-group" style="flex:1">
          <label class="form-label" data-i18n="start_date">Boshlanish</label>
          <input class="form-control" value="${e.start || ''}" oninput="educations[${i}].start=this.value;updatePreview()">
        </div>
        <div class="form-group" style="flex:1">
          <label class="form-label" data-i18n="end_date">Tugash</label>
          <input class="form-control" value="${e.end || ''}" oninput="educations[${i}].end=this.value;updatePreview()">
        </div>
      </div>
      <button class="btn btn-sm btn-secondary" onclick="educations.splice(${i},1);renderEduForms();updatePreview()">✕</button>
    </div>
  `).join('');
}

document.getElementById('addExp')?.addEventListener('click', () => {
  experiences.push({ position: '', company: '', start: '', end: '', desc: '' });
  renderExpForms();
});

document.getElementById('addEdu')?.addEventListener('click', () => {
  educations.push({ school: '', degree: '', start: '', end: '' });
  renderEduForms();
});

document.getElementById('downloadResume')?.addEventListener('click', () => {
  const el = document.getElementById('resumePreview');
  const name = document.getElementById('rName').value || 'resume';
  const opt = {
    margin: 10,
    filename: name.replace(/\s+/g, '_') + '_CV.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  html2pdf().set(opt).from(el).save().then(() => {
    showToast(t('success'), 'success');
    const stats = JSON.parse(localStorage.getItem('hujjatchi_stats') || '{}');
    stats.resume = (stats.resume || 0) + 1;
    stats.docs = (stats.docs || 0) + 1;
    localStorage.setItem('hujjatchi_stats', JSON.stringify(stats));
  });
});

// Init sample
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('rName').value = 'Ali Valiyev';
  document.getElementById('rTitle').value = 'Frontend Developer';
  document.getElementById('rEmail').value = 'ali@example.com';
  document.getElementById('rPhone').value = '+998 90 123 45 67';
  document.getElementById('rLocation').value = "Toshkent, O'zbekiston";
  document.getElementById('rSummary').value = "Tajribali frontend dasturchi. Zamonaviy veb-texnologiyalar bilan ishlayman.";
  document.getElementById('rSkills').value = 'HTML, CSS, JavaScript, React, Git';
  document.getElementById('rLangs').value = "O'zbek (native), Rus (fluent), Ingliz (B2)";
  experiences = [{
    position: 'Frontend Developer',
    company: 'Tech Company',
    start: '2022',
    end: 'Hozir',
    desc: 'React va modern CSS asosida veb-ilovalar yaratish.'
  }];
  educations = [{
    school: "Toshkent Axborot Texnologiyalari Universiteti",
    degree: 'Bakalavr — Dasturiy injiniring',
    start: '2018',
    end: '2022'
  }];
  renderExpForms();
  renderEduForms();
  updatePreview();
});
