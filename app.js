/* =========================================================================
   WEIDWERK — Applikationslogik
   ========================================================================= */

let currentState = 'noe';
let currentView = 'dashboard';
let schusszeitFilter = 'Alle';
let schusszeitSearch = '';

/* ---------------------------- Datumshilfen ---------------------------- */
function isDateInRangeMD(today, from, to){
  const [fm, fd] = from.split('-').map(Number);
  const [tm, td] = to.split('-').map(Number);
  const y = today.getFullYear();
  const start = new Date(y, fm - 1, fd, 0, 0, 0);
  const end = new Date(y, tm - 1, td, 23, 59, 59);
  if (start <= end) {
    return today >= start && today <= end;
  }
  return today >= start || today <= end;
}
function fmtRange(from, to){
  const f = from.split('-').reverse().slice(0,2).join('.');
  const t = to.split('-').reverse().slice(0,2).join('.');
  return `${f}. – ${t}.`;
}

function speciesStatus(sp, stateId){
  const override = sp.overrides && sp.overrides[stateId] ? sp.overrides[stateId] : null;
  const approx = override ? !!override.approx : true;
  const src = override || sp.default;
  const groups = [];
  if (src.all) groups.push({ label:'Gesamt', ranges: src.all });
  if (src.m)   groups.push({ label:'Böcke / Hirsche', ranges: src.m });
  if (src.w)   groups.push({ label:'Weibl. Wild & Jungtiere', ranges: src.w });
  const today = new Date();
  let anyOpen = false;
  const groupStatus = groups.map(g => {
    const open = g.ranges.some(r => isDateInRangeMD(today, r.from, r.to));
    if (open) anyOpen = true;
    return { ...g, open };
  });
  return { approx, groups: groupStatus, anyOpen };
}

/* ------------------------------ Storage -------------------------------- */
async function storageGet(key){
  try{ const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; }
  catch(e){ return null; }
}
async function storageSet(key, value){
  try{ await window.storage.set(key, JSON.stringify(value)); return true; }
  catch(e){ console.error('Storage error', e); return false; }
}

/* ------------------------------ Mondphase ------------------------------- */
const SYNODIC = 29.530588853;
function moonPhaseFraction(date){
  const knownNewMoon = Date.UTC(2000,0,6,18,14,0);
  const diffDays = (date.getTime() - knownNewMoon) / 86400000;
  let phase = (diffDays % SYNODIC) / SYNODIC;
  if (phase < 0) phase += 1;
  return phase;
}
const MOON_NAMES = ['Neumond','Zunehmende Sichel','Erstes Viertel','Zunehmender Mond (Gibbous)','Vollmond','Abnehmender Mond (Gibbous)','Letztes Viertel','Abnehmende Sichel'];
function moonPhaseName(phase){
  const idx = Math.round(phase * 8) % 8;
  return MOON_NAMES[idx];
}
function moonIllumination(phase){
  return Math.round((1 - Math.cos(phase * 2 * Math.PI)) / 2 * 100);
}
function moonSvg(phase, size, glowColor, darkColor){
  const r = size / 2;
  const theta = phase * 2 * Math.PI;
  const cosTheta = Math.cos(theta);
  const rx = Math.max(Math.abs(cosTheta) * r, 0.02);
  const sweep1 = phase < 0.5 ? 1 : 0;
  const sweep2 = cosTheta > 0 ? sweep1 : 1 - sweep1;
  const d = `M ${r},0 A ${rx},${r} 0 0 ${sweep1} ${r},${2*r} A ${r},${r} 0 0 ${sweep2} ${r},0 Z`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <radialGradient id="moonGlow" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="${glowColor}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${glowColor}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="${r}" cy="${r}" r="${r+8}" fill="url(#moonGlow)"/>
    <circle cx="${r}" cy="${r}" r="${r-1}" fill="${darkColor}" stroke="#3A4438" stroke-width="1"/>
    <path d="${d}" fill="${glowColor}"/>
  </svg>`;
}

/* ------------------------------ Sonnenzeiten ---------------------------- */
function sunTimes(date, lat, lon){
  const rad = Math.PI/180;
  const start = Date.UTC(date.getFullYear(),0,1);
  const dayOfYear = Math.floor((date.getTime() - start)/86400000) + 1;
  const gamma = (2*Math.PI/365) * (dayOfYear - 1 + 0.5);
  const eqtime = 229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
  const decl = 0.006918-0.399912*Math.cos(gamma)+0.070257*Math.sin(gamma)-0.006758*Math.cos(2*gamma)+0.000907*Math.sin(2*gamma)-0.002697*Math.cos(3*gamma)+0.00148*Math.sin(3*gamma);
  const latRad = lat*rad;
  const zenith = 90.833*rad;
  let cosHA = (Math.cos(zenith)/(Math.cos(latRad)*Math.cos(decl))) - Math.tan(latRad)*Math.tan(decl);
  cosHA = Math.min(1, Math.max(-1, cosHA));
  const haDeg = Math.acos(cosHA)/rad;
  const solarNoon = 720 - 4*lon - eqtime;
  const sunriseMin = solarNoon - 4*haDeg;
  const sunsetMin = solarNoon + 4*haDeg;
  function toDate(mins){
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0));
    d.setUTCMinutes(Math.round(mins));
    return d;
  }
  return { sunrise: toDate(sunriseMin), sunset: toDate(sunsetMin) };
}
function fmtTime(d){
  return d.toLocaleTimeString('de-AT', { hour:'2-digit', minute:'2-digit', timeZone:'Europe/Vienna' });
}
function addMinutes(d, mins){ return new Date(d.getTime() + mins*60000); }

/* --------------------------------- Icons --------------------------------- */
const ICONS = {
  paw: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="7" r="2.2"/><circle cx="12" cy="5" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M12 10c-4 0-7 3-7 6.2 0 2.1 1.7 3.3 3.6 2.7 1.2-.4 2.2-1 3.4-1 1.2 0 2.2.6 3.4 1 1.9.6 3.6-.6 3.6-2.7C19 13 16 10 12 10z"/></svg>`,
  warn: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01M10.3 3.9L2.5 17a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>`,
  trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>`,
  book: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8DA37F" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V5H6.5A2.5 2.5 0 0 0 4 7.5v12z"/></svg>`,
};

/* --------------------------------------------------------------------------
   RENDER: TOPBAR / STATE SELECT
   -------------------------------------------------------------------------- */
function initStateSelect(){
  const sel = document.getElementById('stateSelect');
  sel.innerHTML = STATES.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  sel.value = currentState;
  sel.addEventListener('change', () => {
    currentState = sel.value;
    renderCurrentView();
  });
}

/* --------------------------------------------------------------------------
   RENDER: DASHBOARD
   -------------------------------------------------------------------------- */
function renderDashboard(){
  const state = STATES.find(s => s.id === currentState);
  const now = new Date();
  const phase = moonPhaseFraction(now);
  const illum = moonIllumination(now);
  const moonName = moonPhaseName(phase);
  const sun = sunTimes(now, state.lat, state.lon);
  const dawn = addMinutes(sun.sunrise, -45);
  const duskEnd = addMinutes(sun.sunset, 45);

  const statuses = SPECIES.map(sp => ({ sp, st: speciesStatus(sp, currentState) }));
  const open = statuses.filter(x => x.st.anyOpen);
  const openSorted = open.slice().sort((a,b)=>a.sp.name.localeCompare(b.sp.name));

  const el = document.getElementById('view-dashboard');
  el.innerHTML = `
    <div class="dash-hero">
      <div class="dash-hero-grid">
        <div class="moon-dial-wrap">${moonSvg(phase, 116, '#DDBB78', '#1B241C')}</div>
        <div class="dash-hero-text">
          <div class="eyebrow">Heute · ${now.toLocaleDateString('de-AT',{weekday:'long', day:'2-digit', month:'long'})}</div>
          <h2>${moonName}</h2>
          <p>Beleuchtungsgrad ca. ${illum}%. Dämmerung und Mondlicht beeinflussen die Wildaktivität — nutze das für die Ansitzplanung in <b style="color:var(--brass-bright)">${state.name}</b>.</p>
          <div class="dash-stat-row">
            <div class="dash-stat"><b>${fmtTime(sun.sunrise)}</b><span>Sonnenaufgang</span></div>
            <div class="dash-stat"><b>${fmtTime(sun.sunset)}</b><span>Sonnenuntergang</span></div>
            <div class="dash-stat"><b>${fmtTime(dawn)}</b><span>Morgendämmerung ca.</span></div>
            <div class="dash-stat"><b>${fmtTime(duskEnd)}</b><span>Büchsenlicht bis ca.</span></div>
            <div class="dash-stat"><b>${open.length} / ${SPECIES.length}</b><span>Arten schussbar</span></div>
          </div>
        </div>
      </div>
    </div>

    <div class="disclaimer">
      ${ICONS.warn}
      <div><b>Hinweis:</b> Dämmerungszeiten sind astronomisch berechnete Näherungswerte (± wenige Minuten) und keine rechtsverbindliche Definition von „Büchsenlicht“. Schusszeiten-Angaben ohne Gewähr — es gilt stets die aktuelle Verordnung deines Bundeslandes.</div>
    </div>

    <div class="section-label">Aktuell schussbar in ${state.name}</div>
    <div class="card">
      ${openSorted.length ? openSorted.slice(0,10).map(x => {
        const g = x.st.groups.filter(g=>g.open).map(g=>g.label).join(', ');
        return `<div class="mini-species-row">
          <div class="name">${x.sp.name}</div>
          <div class="range"><span class="status-badge open"><span class="status-dot"></span>offen</span> &nbsp;${g}</div>
        </div>`;
      }).join('') : `<div class="empty-state">Aktuell ist keine der gelisteten Wildarten in ${state.name} schussbar.</div>`}
      ${openSorted.length > 10 ? `<div style="margin-top:10px; font-size:12.5px; color:var(--moss);">+ ${openSorted.length - 10} weitere — siehe „Schusszeiten“</div>` : ''}
    </div>

    <div class="section-label">Schnellzugriff</div>
    <div class="grid grid-3">
      <div class="card" style="cursor:pointer" onclick="switchView('schusszeiten')">
        <div style="color:var(--brass-bright); margin-bottom:8px;">${ICONS.paw}</div>
        <b style="font-family:var(--font-display); font-size:16px;">Schusszeiten</b>
        <p style="color:var(--parchment-dim); font-size:13px; margin:6px 0 0 0;">Alle Wildarten für ${state.name} im Überblick.</p>
      </div>
      <div class="card" style="cursor:pointer" onclick="switchView('tagebuch')">
        <b style="font-family:var(--font-display); font-size:16px;">Jagdtagebuch</b>
        <p style="color:var(--parchment-dim); font-size:13px; margin:6px 0 0 0;">Ansitze und Strecke dokumentieren.</p>
      </div>
      <div class="card" style="cursor:pointer" onclick="switchView('checkliste')">
        <b style="font-family:var(--font-display); font-size:16px;">Checkliste</b>
        <p style="color:var(--parchment-dim); font-size:13px; margin:6px 0 0 0;">Vor dem Ansitz nichts vergessen.</p>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   RENDER: SCHUSSZEITEN
   -------------------------------------------------------------------------- */
function renderSchusszeiten(){
  const state = STATES.find(s => s.id === currentState);
  const cats = ['Alle', ...new Set(SPECIES.map(s => s.category))];
  const el = document.getElementById('view-schusszeiten');

  let filtered = SPECIES.filter(sp => (schusszeitFilter === 'Alle' || sp.category === schusszeitFilter)
    && sp.name.toLowerCase().includes(schusszeitSearch.toLowerCase()));

  filtered = filtered.slice().sort((a,b) => a.name.localeCompare(b.name));

  el.innerHTML = `
    <div class="disclaimer">
      ${ICONS.warn}
      <div>Angaben ohne Gewähr, teils vereinfacht (Altersklassen zusammengefasst). <b>Richtwert</b>-markierte Einträge sind Näherungen ohne bestätigte Primärquelle. Verbindlich ist stets die Jagdverordnung des Bundeslandes: <a href="${state.link}" target="_blank" rel="noopener">${state.name} – Quelle öffnen ↗</a></div>
    </div>
    <div class="filter-row">
      <input class="search-box" id="speciesSearch" type="text" placeholder="Wildart suchen…" value="${schusszeitSearch}">
      ${cats.map(c => `<div class="chip ${schusszeitFilter===c?'active':''}" data-cat="${c}">${c}</div>`).join('')}
    </div>
    <table class="species-table">
      <thead><tr><th>Wildart</th><th>Status (${state.short})</th><th>Schusszeit ${state.short}</th></tr></thead>
      <tbody>
        ${filtered.map(sp => {
          const st = speciesStatus(sp, currentState);
          const rangeText = st.groups.map(g => `${g.label !== 'Gesamt' ? g.label.split(' ')[0]+': ' : ''}${g.ranges.map(r=>fmtRange(r.from,r.to)).join(' & ')}`).join(' · ');
          return `<tr data-id="${sp.id}">
            <td><div class="sp-name">${sp.name}${st.approx?'<span class="approx-tag">Richtwert</span>':''}</div><div class="sp-cat">${sp.category} · ${sp.latin}</div></td>
            <td>${st.anyOpen ? '<span class="status-badge open"><span class="status-dot"></span>Schussbar</span>' : '<span class="status-badge closed"><span class="status-dot"></span>Schonzeit</span>'}</td>
            <td class="range-mono">${rangeText}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    ${filtered.length===0 ? '<div class="empty-state">Keine Wildart gefunden.</div>' : ''}
  `;

  document.getElementById('speciesSearch').addEventListener('input', (e) => {
    schusszeitSearch = e.target.value;
    const cursorPos = e.target.selectionStart;
    renderSchusszeiten();
    const input = document.getElementById('speciesSearch');
    input.focus();
    input.setSelectionRange(cursorPos, cursorPos);
  });
  el.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
    schusszeitFilter = chip.dataset.cat;
    renderSchusszeiten();
  }));
  el.querySelectorAll('tbody tr').forEach(tr => tr.addEventListener('click', () => openSpeciesModal(tr.dataset.id)));
}

/* --------------------------------------------------------------------------
   RENDER: LEXIKON
   -------------------------------------------------------------------------- */
function renderLexikon(){
  const el = document.getElementById('view-lexikon');
  el.innerHTML = `
    <div class="grid grid-4" id="lexikonGrid">
      ${SPECIES.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(sp => `
        <div class="animal-card" data-id="${sp.id}">
          <div class="thumb">${ICONS.book}</div>
          <div class="body">
            <h4>${sp.name}</h4>
            <div class="latin">${sp.latin}</div>
            <div class="excerpt">${sp.summary}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  el.querySelectorAll('.animal-card').forEach(c => c.addEventListener('click', () => openSpeciesModal(c.dataset.id)));
}

/* --------------------------------------------------------------------------
   MODAL: Wildart-Details
   -------------------------------------------------------------------------- */
function openSpeciesModal(id){
  const sp = SPECIES.find(s => s.id === id);
  if (!sp) return;
  const overlay = document.getElementById('modalOverlay');
  const modal = document.getElementById('modalContent');
  const rows = STATES.map(st => {
    const status = speciesStatus(sp, st.id);
    const text = status.groups.map(g => `${g.label !== 'Gesamt' ? g.label+': ' : ''}${g.ranges.map(r=>fmtRange(r.from,r.to)).join(' & ')}`).join(' | ');
    return `<tr>
      <td style="color:${st.id===currentState?'var(--brass-bright)':'var(--parchment-dim)'}; font-weight:${st.id===currentState?'700':'400'};">${st.name}</td>
      <td class="range-mono">${text}${status.approx?'<span class="approx-tag">Richtwert</span>':''}</td>
    </tr>`;
  }).join('');

  modal.innerHTML = `
    <div class="modal-close" id="modalCloseBtn">✕</div>
    <h3>${sp.name}</h3>
    <div class="latin">${sp.latin} · ${sp.category}</div>
    <div class="modal-grid">
      <div class="modal-fact"><span>Gewicht</span><b>${sp.gewicht}</b></div>
      <div class="modal-fact"><span>Kategorie</span><b>${sp.category}</b></div>
    </div>
    <div class="modal-section"><h5>Aussehen</h5><p>${sp.aussehen}</p></div>
    <div class="modal-section"><h5>Lebensraum</h5><p>${sp.lebensraum}</p></div>
    <div class="modal-section"><h5>Verhalten</h5><p>${sp.verhalten}</p></div>
    <div class="modal-section"><h5>Kennzeichen &amp; Spuren</h5><p>${sp.kennzeichen}</p></div>
    <div class="modal-section">
      <h5>Schusszeiten nach Bundesland</h5>
      <table class="modal-schusszeit-table">${rows}</table>
    </div>
  `;
  overlay.classList.add('active');
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
}
function closeModal(){ document.getElementById('modalOverlay').classList.remove('active'); }
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target.id === 'modalOverlay') closeModal();
});

/* --------------------------------------------------------------------------
   RENDER: MONDPHASEN
   -------------------------------------------------------------------------- */
function renderMond(){
  const el = document.getElementById('view-mond');
  const now = new Date();
  const phase = moonPhaseFraction(now);
  const illum = moonIllumination(now);
  const age = (phase * SYNODIC).toFixed(1);

  const year = now.getFullYear(), month = now.getMonth();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Monday=0

  let dayCells = '';
  for (let i=0; i<firstWeekday; i++) dayCells += `<div></div>`;
  for (let d=1; d<=daysInMonth; d++){
    const date = new Date(year, month, d);
    const ph = moonPhaseFraction(date);
    const isToday = d === now.getDate();
    dayCells += `<div class="moon-day ${isToday?'today':''}">
      ${moonSvg(ph, 26, '#DDBB78', '#1B241C')}
      <div class="num">${d}</div>
    </div>`;
  }

  el.innerHTML = `
    <div class="dash-hero">
      <div class="moon-big-wrap">
        ${moonSvg(phase, 150, '#DDBB78', '#1B241C')}
        <div>
          <div class="eyebrow">Aktuelle Mondphase</div>
          <h2 style="font-family:var(--font-display); font-size:27px; margin:0 0 10px 0;">${moonPhaseName(phase)}</h2>
          <div class="dash-stat-row" style="margin-top:0;">
            <div class="dash-stat"><b>${illum}%</b><span>Beleuchtet</span></div>
            <div class="dash-stat"><b>${age} Tage</b><span>Mondalter</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="disclaimer">
      ${ICONS.warn}
      <div>Ein Einfluss der Mondphase auf die Wildaktivität ist unter Jägern verbreitetes Erfahrungswissen, wissenschaftlich aber nicht eindeutig belegt. Manche Jäger nutzen helle Vollmondnächte für nächtliche Beobachtung, andere bevorzugen dunklere Nächte für die Nachsuche. Verstehe den Kalender als Orientierungshilfe, nicht als Garantie.</div>
    </div>
    <div class="section-label">${now.toLocaleDateString('de-AT',{month:'long', year:'numeric'})}</div>
    <div class="card">
      <div style="display:grid; grid-template-columns:repeat(7,1fr); gap:6px; margin-bottom:8px; font-size:11px; color:var(--moss); text-align:center;">
        <div>Mo</div><div>Di</div><div>Mi</div><div>Do</div><div>Fr</div><div>Sa</div><div>So</div>
      </div>
      <div class="moon-calendar">${dayCells}</div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   RENDER: JAGDTAGEBUCH
   -------------------------------------------------------------------------- */
async function renderTagebuch(){
  const el = document.getElementById('view-tagebuch');
  el.innerHTML = `<div class="empty-state">Lade Einträge…</div>`;
  const entries = (await storageGet('diary-entries')) || [];

  el.innerHTML = `
    <div class="card" style="margin-bottom:24px;">
      <div class="section-label" style="margin-top:0;">Neuer Eintrag</div>
      <div class="form-grid">
        <div class="field"><label>Datum</label><input type="date" id="diaryDate" value="${new Date().toISOString().slice(0,10)}"></div>
        <div class="field"><label>Bundesland</label>
          <select id="diaryState">${STATES.map(s=>`<option value="${s.id}" ${s.id===currentState?'selected':''}>${s.name}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Wildart</label>
          <select id="diarySpecies">${SPECIES.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Anzahl</label><input type="number" id="diaryCount" min="0" value="1"></div>
        <div class="field"><label>Ort / Revier</label><input type="text" id="diaryOrt" placeholder="z. B. Hochleiten-Revier"></div>
        <div class="field"><label>Art des Eintrags</label>
          <select id="diaryType"><option>Beobachtung</option><option>Ansitz</option><option>Erlegung</option><option>Fährtenfund</option><option>Sonstiges</option></select>
        </div>
      </div>
      <div class="field" style="margin-top:12px;"><label>Notizen</label><textarea id="diaryNote" placeholder="Wind, Witterung, Besonderheiten…"></textarea></div>
      <div style="margin-top:14px;"><button class="btn" id="diarySaveBtn">Eintrag speichern</button></div>
    </div>
    <div class="section-label">Bisherige Einträge (${entries.length})</div>
    <div id="diaryList">
      ${entries.length===0 ? `<div class="empty-state">Noch keine Einträge — leg gleich los.</div>` :
        entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(en => {
          const sp = SPECIES.find(s=>s.id===en.speciesId);
          const st = STATES.find(s=>s.id===en.stateId);
          return `<div class="diary-entry" data-id="${en.id}">
            <div>
              <div class="meta">${en.date} · ${en.type} · ${st?st.name:''}</div>
              <div class="title">${sp?sp.name:'Unbekannt'} ${en.count?`× ${en.count}`:''} ${en.ort?`— ${en.ort}`:''}</div>
              ${en.note ? `<div class="note">${en.note}</div>` : ''}
            </div>
            <button class="icon-btn" data-del="${en.id}">${ICONS.trash}</button>
          </div>`;
        }).join('')}
    </div>
  `;

  document.getElementById('diarySaveBtn').addEventListener('click', async () => {
    const newEntry = {
      id: 'e' + Date.now(),
      date: document.getElementById('diaryDate').value || new Date().toISOString().slice(0,10),
      stateId: document.getElementById('diaryState').value,
      speciesId: document.getElementById('diarySpecies').value,
      count: parseInt(document.getElementById('diaryCount').value) || 0,
      ort: document.getElementById('diaryOrt').value,
      type: document.getElementById('diaryType').value,
      note: document.getElementById('diaryNote').value,
    };
    const current = (await storageGet('diary-entries')) || [];
    current.push(newEntry);
    await storageSet('diary-entries', current);
    renderTagebuch();
  });

  el.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
    const current = (await storageGet('diary-entries')) || [];
    const updated = current.filter(e => e.id !== btn.dataset.del);
    await storageSet('diary-entries', updated);
    renderTagebuch();
  }));
}

/* --------------------------------------------------------------------------
   RENDER: CHECKLISTE
   -------------------------------------------------------------------------- */
async function renderChecklist(){
  const el = document.getElementById('view-checkliste');
  el.innerHTML = `<div class="empty-state">Lade Checkliste…</div>`;
  const state = (await storageGet('checklist-state')) || {};

  const cats = [...new Set(CHECKLIST_ITEMS.map(i => i.cat))];
  el.innerHTML = `
    <div class="card">
      ${cats.map(cat => `
        <div class="checklist-cat">${cat}</div>
        ${CHECKLIST_ITEMS.filter(i=>i.cat===cat).map(item => `
          <div class="checklist-item ${state[item.id]?'checked':''}" data-id="${item.id}">
            <div class="checkbox">${state[item.id] ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#14200F" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>' : ''}</div>
            <div class="label">${item.label}</div>
          </div>
        `).join('')}
      `).join('')}
      <div style="margin-top:16px;"><button class="btn secondary" id="resetChecklist">Alle zurücksetzen</button></div>
    </div>
  `;
  el.querySelectorAll('.checklist-item').forEach(item => item.addEventListener('click', async () => {
    const s = (await storageGet('checklist-state')) || {};
    s[item.dataset.id] = !s[item.dataset.id];
    await storageSet('checklist-state', s);
    renderChecklist();
  }));
  document.getElementById('resetChecklist').addEventListener('click', async () => {
    await storageSet('checklist-state', {});
    renderChecklist();
  });
}

/* --------------------------------------------------------------------------
   NAVIGATION
   -------------------------------------------------------------------------- */
const VIEW_META = {
  dashboard:    { title:'Übersicht',        sub:'Dein Revier auf einen Blick' },
  schusszeiten: { title:'Schusszeiten',     sub:'Nach Bundesland und Wildart filtern' },
  lexikon:      { title:'Wildtier-Lexikon', sub:'Erkennungsmerkmale, Lebensraum & Verhalten' },
  mond:         { title:'Mondphasen',       sub:'Mondkalender für die Ansitzplanung' },
  tagebuch:     { title:'Jagdtagebuch',     sub:'Beobachtungen und Strecke festhalten' },
  checkliste:   { title:'Checkliste',       sub:'Vorbereitung für den Ansitz' },
};

function switchView(view){
  currentView = view;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  document.getElementById('pageTitle').textContent = VIEW_META[view].title;
  document.getElementById('pageSub').textContent = VIEW_META[view].sub;
  renderCurrentView();
}
function renderCurrentView(){
  if (currentView === 'dashboard') renderDashboard();
  else if (currentView === 'schusszeiten') renderSchusszeiten();
  else if (currentView === 'lexikon') renderLexikon();
  else if (currentView === 'mond') renderMond();
  else if (currentView === 'tagebuch') renderTagebuch();
  else if (currentView === 'checkliste') renderChecklist();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => switchView(item.dataset.view));
});

/* --------------------------------------------------------------------------
   INIT
   -------------------------------------------------------------------------- */
initStateSelect();
renderDashboard();
