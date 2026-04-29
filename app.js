/**
 * app.js — Logique principale Health Recommender
 */

const state = {
  selectedSymptoms: new Set(),
  history: JSON.parse(localStorage.getItem('healthHistory') || '[]'),
  currentResult: null
};

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initSymptomTags();
  initCharCount();
  updateStats();
  renderHistory();
});

/* ============================================================
   SYMPTOM TAGS
   ============================================================ */
function initSymptomTags() {
  document.querySelectorAll('#symptomTags .tag').forEach(tag => {
    tag.addEventListener('click', () => toggleTag(tag));
  });
}

function toggleTag(tagEl) {
  const symptom = tagEl.dataset.symptom;
  if (state.selectedSymptoms.has(symptom)) {
    state.selectedSymptoms.delete(symptom);
    tagEl.classList.remove('active');
  } else {
    state.selectedSymptoms.add(symptom);
    tagEl.classList.add('active');
  }
  updateSelectedTagsDisplay();
  updateStats();
}

function clearAllTags() {
  state.selectedSymptoms.clear();
  document.querySelectorAll('#symptomTags .tag').forEach(t => t.classList.remove('active'));
  updateSelectedTagsDisplay();
  updateStats();
}

function updateSelectedTagsDisplay() {
  const container = document.getElementById('selectedTagsContainer');
  const list = document.getElementById('selectedTagsList');
  if (state.selectedSymptoms.size === 0) {
    container.style.display = 'none';
    return;
  }
  container.style.display = 'flex';
  list.innerHTML = [...state.selectedSymptoms]
    .map(s => `<span class="selected-tag-chip">${s}</span>`)
    .join('');
}

/* ============================================================
   CHAR COUNT
   ============================================================ */
function initCharCount() {
  const ta = document.getElementById('freeText');
  const counter = document.getElementById('charCount');
  ta.addEventListener('input', () => {
    counter.textContent = ta.value.length + ' caractères';
    updateStats();
  });
}

/* ============================================================
   STATS BAR
   ============================================================ */
function updateStats() {
  const symCount = state.selectedSymptoms.size +
    (document.getElementById('freeText')?.value.trim() ? 1 : 0);
  document.getElementById('statSymptoms').textContent = symCount;
  document.getElementById('statAnalyses').textContent = state.history.length;
}

/* ============================================================
   TABS
   ============================================================ */
function switchTab(tabId, clickedBtn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  clickedBtn.classList.add('active');
  document.getElementById('tab-' + tabId).classList.add('active');
  if (tabId === 'history') renderHistory();
}

/* ============================================================
   MAIN ANALYSIS
   ============================================================ */
async function analyzeSymptoms() {
  const freeText = document.getElementById('freeText').value.trim();
  const ageGroup = document.getElementById('ageGroup').value;
  const duration = document.getElementById('duration').value;
  const symptoms = [...state.selectedSymptoms];

  if (symptoms.length === 0 && !freeText) {
    showError('Veuillez sélectionner au moins un symptôme ou décrire vos symptômes.');
    return;
  }

  setLoading(true);
  hideError();

  try {
    const result = await callClaudeAPI({ symptoms, freeText, ageGroup, duration });
    state.currentResult = result;
    displayResults(result);
    saveToHistory(result, { symptoms, freeText, ageGroup, duration });
    updateStats();
  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

/* ============================================================
   DISPLAY RESULTS
   ============================================================ */
function displayResults(data) {
  document.getElementById('emptyState').style.display = 'none';
  const container = document.getElementById('resultsContainer');
  container.style.display = 'block';
  container.classList.remove('fade-in');
  void container.offsetWidth; // reflow
  container.classList.add('fade-in');

  switchTab('results', document.querySelector('.tab[data-tab="results"]'));

  renderSeverityBanner(data.diagnostic_principal);
  renderConsultAlert(data.consulter_medecin);
  renderTreatments(data.traitements);
  renderHygieneMeasures(data.mesures_hygiene);
  renderEntities(data.entites_medicales);
  renderAlternatives(data.diagnostics_alternatifs);
}

/* ---- Severity Banner ---- */
function renderSeverityBanner(diag) {
  const banner = document.getElementById('severityBanner');
  const icon   = document.getElementById('severityIcon');
  const label  = document.getElementById('severityLabel');
  const name   = document.getElementById('mainDiagnosis');
  const desc   = document.getElementById('diagDescription');
  const arc    = document.getElementById('confidenceArc');
  const num    = document.getElementById('confidenceNum');
  const ring   = document.getElementById('confidenceRing');

  const map = {
    benin:   { icon: '✅', label: 'Bénin',   cls: 'benin',   color: '#16a34a' },
    modere:  { icon: '⚠️', label: 'Modéré',  cls: 'modere',  color: '#d97706' },
    urgence: { icon: '🚨', label: 'Urgence', cls: 'urgence', color: '#dc2626' }
  };
  const sev = map[diag.severite] || map.modere;

  banner.className = 'severity-banner ' + sev.cls;
  icon.textContent  = sev.icon;
  label.textContent = 'Niveau : ' + sev.label;
  name.textContent  = diag.nom;
  desc.textContent  = diag.description || '';

  // Confidence ring animation
  const pct = Math.min(100, Math.max(0, diag.score_confiance || 0));
  const circumference = 2 * Math.PI * 15.9;
  const dash = (pct / 100) * circumference;
  arc.setAttribute('stroke-dasharray', dash.toFixed(1) + ' ' + circumference.toFixed(1));
  arc.style.color = sev.color;
  num.textContent = pct + '%';
}

/* ---- Consult Alert ---- */
function renderConsultAlert(consult) {
  const alert = document.getElementById('consultAlert');
  const msg   = document.getElementById('consultMessage');
  if (consult && (consult.requis || consult.urgence)) {
    alert.style.display = 'flex';
    alert.className = 'consult-alert' + (consult.urgence ? ' urgent' : '');
    msg.textContent = consult.message || 'Consultez un médecin.';
  } else {
    alert.style.display = 'none';
  }
}

/* ---- Treatments ---- */
function renderTreatments(traitements) {
  const list = document.getElementById('treatmentsList');
  if (!traitements || traitements.length === 0) {
    list.innerHTML = '<p class="empty-msg">Aucun traitement spécifique recommandé.</p>';
    return;
  }
  list.innerHTML = traitements.map((t, i) => {
    const typeCls   = t.type === 'medicament' ? 'medicament' : 'mesure';
    const typeLabel = t.type === 'medicament' ? 'Médicament' : 'Mesure';
    const icon      = t.type === 'medicament' ? '💊' : '🌿';
    return `
      <div class="treatment-card" style="animation-delay:${i * 60}ms">
        <div class="treatment-icon-wrap ${typeCls}">${icon}</div>
        <div class="treatment-body">
          <div class="treatment-header">
            <span class="treatment-name">${escHtml(t.nom)}</span>
            <span class="treatment-type ${typeCls}">${typeLabel}</span>
          </div>
          ${t.dosage ? `<div class="treatment-dosage"><strong>Posologie :</strong> ${escHtml(t.dosage)}</div>` : ''}
          <div class="treatment-indication">${escHtml(t.indication)}</div>
          ${t.precaution ? `<div class="treatment-note">⚠️ ${escHtml(t.precaution)}</div>` : ''}
        </div>
      </div>`;
  }).join('');
}

/* ---- Hygiene Measures ---- */
function renderHygieneMeasures(measures) {
  const block = document.getElementById('hygieneBlock');
  const list  = document.getElementById('hygieneList');
  if (!measures || measures.length === 0) { block.style.display = 'none'; return; }
  block.style.display = 'block';
  list.innerHTML = measures.map(m => `<li>${escHtml(m)}</li>`).join('');
}

/* ---- NLP Entities ---- */
function renderEntities(entities) {
  const block = document.getElementById('entitiesBlock');
  const grid  = document.getElementById('entitiesList');
  if (!entities) { block.style.display = 'none'; return; }

  const chips = [];
  (entities.symptomes || []).forEach(s =>
    chips.push(`<span class="entity-chip symptome">🔴 ${escHtml(s)}</span>`));
  (entities.conditions_possibles || []).forEach(c =>
    chips.push(`<span class="entity-chip condition">🔵 ${escHtml(c)}</span>`));
  (entities.medicaments_mentionnes || []).forEach(m =>
    chips.push(`<span class="entity-chip medicament">💊 ${escHtml(m)}</span>`));
  (entities.contexte || []).forEach(ctx =>
    chips.push(`<span class="entity-chip contexte">📋 ${escHtml(ctx)}</span>`));

  if (chips.length === 0) { block.style.display = 'none'; return; }
  block.style.display = 'block';
  grid.innerHTML = chips.join('');
}

/* ---- Alternative Diagnostics ---- */
function renderAlternatives(alts) {
  const list = document.getElementById('alternativesList');
  if (!alts || alts.length === 0) {
    list.innerHTML = '<p class="empty-msg">Aucun diagnostic alternatif disponible.</p>';
    return;
  }
  list.innerHTML = alts.map((a, i) => `
    <div class="alt-card" style="animation-delay:${i * 80}ms">
      <div class="alt-header">
        <div class="alt-rank">${i + 1}</div>
        <span class="alt-name">${escHtml(a.nom)}</span>
        <span class="alt-prob">${a.probabilite}%</span>
      </div>
      <div class="alt-bar-bg">
        <div class="alt-bar" style="width:${a.probabilite}%"></div>
      </div>
      <div class="alt-description">${escHtml(a.description)}</div>
    </div>`).join('');
}

/* ============================================================
   HISTORY
   ============================================================ */
function saveToHistory(result, formData) {
  const symptomsStr = formData.symptoms.length > 0
    ? formData.symptoms.join(', ')
    : (formData.freeText ? formData.freeText.slice(0, 60) + (formData.freeText.length > 60 ? '…' : '') : '');

  const entry = {
    id: Date.now(),
    date: new Date().toLocaleString('fr-FR'),
    diagnosis: result.diagnostic_principal.nom,
    severity: result.diagnostic_principal.severite,
    confidence: result.diagnostic_principal.score_confiance,
    symptoms: symptomsStr,
    result: result
  };
  state.history.unshift(entry);
  if (state.history.length > 20) state.history = state.history.slice(0, 20);
  localStorage.setItem('healthHistory', JSON.stringify(state.history));
}

function renderHistory() {
  const list = document.getElementById('historyList');
  if (state.history.length === 0) {
    list.innerHTML = '<div class="history-empty">📭 Aucune analyse dans l\'historique.</div>';
    return;
  }
  list.innerHTML = state.history.map(entry => `
    <div class="history-item" onclick="loadHistoryEntry(${entry.id})">
      <div class="history-meta">
        <span class="history-date">🕐 ${entry.date}</span>
        <span class="history-severity ${entry.severity}">${entry.severity}</span>
      </div>
      <div class="history-diagnosis">${escHtml(entry.diagnosis)}</div>
      <div class="history-symptoms">${escHtml(entry.symptoms)}</div>
    </div>`).join('');
}

function loadHistoryEntry(id) {
  const entry = state.history.find(e => e.id === id);
  if (!entry) return;
  displayResults(entry.result);
  switchTab('results', document.querySelector('.tab[data-tab="results"]'));
}

function clearHistory() {
  if (!confirm('Effacer tout l\'historique ?')) return;
  state.history = [];
  localStorage.removeItem('healthHistory');
  renderHistory();
  updateStats();
}

/* ============================================================
   UI HELPERS
   ============================================================ */
function setLoading(isLoading) {
  const btn    = document.getElementById('analyzeBtn');
  const text   = document.getElementById('btnText');
  const loader = document.getElementById('btnLoader');
  btn.disabled = isLoading;
  text.style.display  = isLoading ? 'none' : 'inline';
  loader.style.display = isLoading ? 'inline-block' : 'none';
  if (!isLoading) text.textContent = '🔍 Analyser avec Claude AI';
}

function showError(message) {
  let errEl = document.getElementById('errorBanner');
  if (!errEl) {
    errEl = document.createElement('div');
    errEl.id = 'errorBanner';
    errEl.className = 'error-banner';
    document.getElementById('analyzeBtn').insertAdjacentElement('afterend', errEl);
  }
  errEl.innerHTML = '<span>❌</span><span>' + escHtml(message) + '</span>';
  errEl.style.display = 'flex';
}

function hideError() {
  const errEl = document.getElementById('errorBanner');
  if (errEl) errEl.style.display = 'none';
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
