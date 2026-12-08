import { trackGoal } from './services/analytics.js';
import { repo } from './data/repository.js';
import { ACTIVITY_SUBTYPES, PROFICIENCY_LEVELS } from './data/schema.js';
import { exportFullDatabase, importDatabaseFromFile } from './services/import-export.js';
import { createDefaultFilterState, applyFilters } from './services/filters.js';
import { i18n } from './services/i18n.js';
import { renderTimeline } from './views/timeline.js';
import { openRecordEditor } from './views/record-editor.js';
import { openRecordDetails } from './views/record-details.js';

const urlParams = new URLSearchParams(window.location.search);
const isEditMode = urlParams.get('edit') === 'true' || urlParams.get('edit') === '1';

if (isEditMode) {
  document.body.classList.add('is-edit-mode');
}

let filters = createDefaultFilterState();
let zoom = 1;
let selectedRecordId = null;
let searchTimer = null;

const timelineCanvas = document.getElementById('timelineCanvas');
const drawerPanel = document.getElementById('drawerPanel');
const drawerTitle = document.getElementById('drawerTitle');
const drawerContent = document.getElementById('drawerContent');
const activeFiltersBar = document.getElementById('activeFiltersBar');
const filterSidebar = document.querySelector('.sidebar');
const mobileBackdrop = document.getElementById('mobileBackdrop');

function syncTechLogicButtons() {
  document.querySelectorAll('#techLogicToggle button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === filters.techMode);
  });
}

function openMobileFilters() {
  closeDrawer();
  filterSidebar?.classList.add('is-open');
  mobileBackdrop?.classList.remove('hidden');
}

function closeMobileFilters() {
  filterSidebar?.classList.remove('is-open');
  if (drawerPanel?.classList.contains('hidden')) {
    mobileBackdrop?.classList.add('hidden');
  }
}

function handleShowDetails(recordId) {
  selectedRecordId = recordId;
  refreshView();
  const state = repo.getState();
  const rec = state.records.find(r => r.id === recordId);
  if (rec) {
    trackGoal('record_open', { id: rec.id, type: rec.type, title: rec.title });
  }
  openDrawer(i18n.t('details_title'));
  openRecordDetails(drawerContent, state, recordId, {
    onEdit: recItem => handleOpenEditor(recItem),
    onDelete: id => {
      repo.deleteRecord(id);
      closeDrawer();
    },
  });
}

function openDrawer(title) {
  closeMobileFilters();
  drawerTitle.textContent = title;
  drawerPanel.classList.remove('hidden');
  if (window.innerWidth <= 900) {
    mobileBackdrop?.classList.remove('hidden');
  }
}

function closeDrawer() {
  selectedRecordId = null;
  drawerPanel.classList.add('hidden');
  drawerContent.innerHTML = '';
  if (!filterSidebar?.classList.contains('is-open')) {
    mobileBackdrop?.classList.add('hidden');
  }
  refreshView();
}

function createCheckboxItem(value, labelText, isChecked, onChange) {
  const label = document.createElement('label');
  label.className = 'filter-checkbox';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = value;
  input.checked = isChecked;
  input.addEventListener('change', onChange);

  const span = document.createElement('span');
  span.textContent = labelText;

  label.appendChild(input);
  label.appendChild(span);
  return label;
}

function renderActiveFiltersBar(state) {
  const chips = [];

  if (filters.query.trim()) {
    chips.push({
      label: '"' + filters.query.trim() + '"',
      cls: 'chip--search',
      onRemove: () => {
        filters.query = '';
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
      },
    });
  }

  filters.techIds.forEach(id => {
    const tech = state.dictionaries.technologies.find(t => t.id === id);
    if (tech) {
      const modeLabel = filters.techMode === 'ALL' ? i18n.t('logic_all') : i18n.t('logic_any');
      chips.push({
        label: tech.name + (filters.techIds.length > 1 ? ' (' + modeLabel + ')' : ''),
        cls: 'chip--tech',
        onRemove: () => {
          filters.techIds = filters.techIds.filter(x => x !== id);
        },
      });
    }
  });

  filters.levels.forEach(lvl => {
    chips.push({
      label: i18n.tLevel(lvl),
      cls: 'chip--level',
      onRemove: () => {
        filters.levels = filters.levels.filter(x => x !== lvl);
      },
    });
  });

  filters.domainIds.forEach(id => {
    const dom = state.dictionaries.domains.find(d => d.id === id);
    if (dom) {
      chips.push({
        label: dom.name,
        cls: 'chip--domain',
        onRemove: () => {
          filters.domainIds = filters.domainIds.filter(x => x !== id);
        },
      });
    }
  });

  filters.types.forEach(t => {
    chips.push({
      label: i18n.tEnum(t),
      cls: 'chip--type',
      onRemove: () => {
        filters.types = filters.types.filter(x => x !== t);
      },
    });
  });

  const badge = document.getElementById('mobileFilterBadge');
  if (badge) {
    badge.textContent = String(chips.length);
    badge.classList.toggle('hidden', chips.length === 0);
  }

  activeFiltersBar.innerHTML = '';

  if (chips.length === 0) {
    activeFiltersBar.classList.add('hidden');
    return;
  }

  activeFiltersBar.classList.remove('hidden');

  const lbl = document.createElement('span');
  lbl.className = 'active-filters-bar__label';
  lbl.textContent = i18n.t('active_filters_lbl');
  activeFiltersBar.appendChild(lbl);

  chips.forEach(c => {
    const chipEl = document.createElement('span');
    chipEl.className = 'filter-chip ' + c.cls;
    chipEl.textContent = c.label + ' ';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '✕';
    btn.addEventListener('click', () => {
      c.onRemove();
      refreshView();
    });

    chipEl.appendChild(btn);
    activeFiltersBar.appendChild(chipEl);
  });
}

function renderSidebarFilters(state) {
  const techBox = document.getElementById('filterTechnologies');
  const visibleTechs =
    i18n.isTravelMode() && filters.domainIds.length > 0
      ? state.dictionaries.technologies.filter(
        t => !t.countryId || filters.domainIds.includes(t.countryId)
      )
      : state.dictionaries.technologies;

  if (i18n.isTravelMode() && filters.domainIds.length > 0) {
    const visibleIds = new Set(visibleTechs.map(t => t.id));
    filters.techIds = filters.techIds.filter(id => visibleIds.has(id));
  }

  techBox.innerHTML = '';

  if (visibleTechs.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'text-muted';
    empty.textContent = i18n.t('no_techs');
    techBox.appendChild(empty);
  } else {
    visibleTechs.forEach(t => {
      const item = createCheckboxItem(t.id, t.name, filters.techIds.includes(t.id), () => {
        filters.techIds = Array.from(techBox.querySelectorAll('input:checked')).map(i => i.value);
        if (filters.techIds.includes(t.id)) {
          trackGoal('filter_used', { filterType: 'skill', value: t.name });
        }
        refreshView();
      });
      techBox.appendChild(item);
    });
  }

  const levelBox = document.getElementById('filterLevels');
  levelBox.innerHTML = '';
  PROFICIENCY_LEVELS.forEach(lvl => {
    const item = createCheckboxItem(lvl, i18n.tLevel(lvl), filters.levels.includes(lvl), () => {
      filters.levels = Array.from(levelBox.querySelectorAll('input:checked')).map(i => i.value);
      if (filters.levels.includes(lvl)) {
        trackGoal('filter_used', { filterType: 'level', value: lvl });
      }
      refreshView();
    });
    levelBox.appendChild(item);
  });

  const domBox = document.getElementById('filterDomains');
  domBox.innerHTML = '';
  if (state.dictionaries.domains.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'text-muted';
    empty.textContent = i18n.t('no_domains');
    domBox.appendChild(empty);
  } else {
    state.dictionaries.domains.forEach(d => {
      const item = createCheckboxItem(d.id, d.name, filters.domainIds.includes(d.id), () => {
        filters.domainIds = Array.from(domBox.querySelectorAll('input:checked')).map(i => i.value);
        if (filters.domainIds.includes(d.id)) {
          trackGoal('filter_used', { filterType: 'domain', value: d.name });
        }
        refreshView();
      });
      domBox.appendChild(item);
    });
  }

  const allTypes = ['Experience', 'Project', ...ACTIVITY_SUBTYPES];
  const typeBox = document.getElementById('filterTypes');
  typeBox.innerHTML = '';
  allTypes.forEach(t => {
    const item = createCheckboxItem(t, i18n.tEnum(t), filters.types.includes(t), () => {
      filters.types = Array.from(typeBox.querySelectorAll('input:checked')).map(i => i.value);
      if (filters.types.includes(t)) {
        trackGoal('filter_used', { filterType: 'type', value: t });
      }
      refreshView();
    });
    typeBox.appendChild(item);
  });
}

function refreshView() {
  const state = repo.getState();
  syncTechLogicButtons();
  renderSidebarFilters(state);
  renderActiveFiltersBar(state);

  if (state.records.length === 0) {
    timelineCanvas.innerHTML = '';
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'empty-state';

    const p = document.createElement('p');
    p.textContent = i18n.t('empty_db');

    const btn = document.createElement('button');
    btn.className = 'btn btn--secondary';
    btn.textContent = i18n.t('btn_load_sample');
    btn.addEventListener('click', () => loadSampleData(true));

    emptyWrap.appendChild(p);
    emptyWrap.appendChild(btn);
    timelineCanvas.appendChild(emptyWrap);
    return;
  }

  const filteredRecords = applyFilters(state, filters);
  renderTimeline(
    timelineCanvas,
    { ...state, records: filteredRecords },
    {
      zoom,
      selectedId: selectedRecordId,
      onSelectRecord: id => handleShowDetails(id),
    }
  );
}

function handleOpenEditor(record = null) {
  openDrawer(record ? i18n.t('editor_edit') : i18n.t('editor_new'));
  openRecordEditor(drawerContent, {
    record,
    onSaved: savedRec => handleShowDetails(savedRec.id),
    onCancel: () => closeDrawer(),
  });
}
async function loadSampleData(replaceMode = false) {
  const lang = i18n.getLang();
  let url = './data/sample-data-' + lang + '.json';
  if (i18n.isTravelMode()) {
    url = './data/travel-' + (lang === 'en' ? 'en' : 'ru') + '.json';
  } else if (lang === 'nvo') {
    url = './data/nvo.json';
  }
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Файл не найден: ' + url);
    const json = await res.json();
    if (replaceMode) {
      repo.replaceDatabase(json);
    } else {
      repo.mergeDatabase(json);
    }
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
}
document.getElementById('btnNewRecord')?.addEventListener('click', () => handleOpenEditor(null));
document.getElementById('btnCloseDrawer')?.addEventListener('click', closeDrawer);
document.getElementById('btnExport')?.addEventListener('click', exportFullDatabase);
document.getElementById('btnMobileFilters')?.addEventListener('click', openMobileFilters);
document.getElementById('btnCloseFilters')?.addEventListener('click', closeMobileFilters);
mobileBackdrop?.addEventListener('click', () => {
  closeMobileFilters();
  closeDrawer();
});
const fileInput = document.getElementById('fileInput');
document.getElementById('btnImport')?.addEventListener('click', () => fileInput?.click());
fileInput?.addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const hasRecords = repo.getState().records.length > 0;
    let mode = 'replace';
    if (hasRecords) {
      const shouldMerge = confirm(i18n.t('import_mode_prompt'));
      mode = shouldMerge ? 'merge' : 'replace';
    }
    await importDatabaseFromFile(file, mode);
    filters = createDefaultFilterState();
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
    selectedRecordId = null;
    closeDrawer();
    refreshView();
  } catch (err) {
    alert(err.message);
  }
  fileInput.value = '';
});
document.getElementById('searchInput')?.addEventListener('input', e => {
  filters.query = e.target.value;
  refreshView();
  clearTimeout(searchTimer);
  if (filters.query.trim().length >= 2) {
    searchTimer = setTimeout(() => {
      trackGoal('filter_used', { filterType: 'search', query: filters.query.trim() });
    }, 800);
  }
});
document.getElementById('btnResetFilters')?.addEventListener('click', () => {
  filters = createDefaultFilterState();
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  refreshView();
});
document.querySelectorAll('#techLogicToggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    filters.techMode = btn.dataset.mode;
    refreshView();
  });
});
document.getElementById('btnZoomIn')?.addEventListener('click', () => {
  zoom = Math.min(4, +(zoom + 0.25).toFixed(2));
  const zoomLabel = document.getElementById('zoomLabel');
  if (zoomLabel) zoomLabel.textContent = Math.round(zoom * 100) + '%';
  trackGoal('timeline_zoom', { direction: 'in', zoom });
  refreshView();
});
document.getElementById('btnZoomOut')?.addEventListener('click', () => {
  zoom = Math.max(0.25, +(zoom - 0.25).toFixed(2));
  const zoomLabel = document.getElementById('zoomLabel');
  if (zoomLabel) zoomLabel.textContent = Math.round(zoom * 100) + '%';
  trackGoal('timeline_zoom', { direction: 'out', zoom });
  refreshView();
});
document.querySelectorAll('#langToggle button').forEach(btn => {
  btn.addEventListener('click', async () => {
    const targetLang = btn.dataset.lang;
    if (targetLang === i18n.getLang()) return;
    i18n.setLang(targetLang);
    trackGoal('lang_switch', { lang: targetLang });
    if (!isEditMode || repo.getState().records.length === 0) {
      await loadSampleData(true);
    }
    filters = createDefaultFilterState();
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
    selectedRecordId = null;
    closeDrawer();
    refreshView();
  });
});
async function initApp() {
  if (i18n.isTravelMode()) {
    document.body.classList.add('is-travel-mode');
    const brandTitle = document.querySelector('.topbar__brand h1');
    if (brandTitle) brandTitle.textContent = 'Travel Lab';
    document.title = 'Travel Lab — Journey Timeline';
  }
  i18n.applyStaticDOM();
  if (!isEditMode || repo.getState().records.length === 0) {
    await loadSampleData(true);
  }
  repo.subscribe(() => refreshView());
  refreshView();
}
initApp();