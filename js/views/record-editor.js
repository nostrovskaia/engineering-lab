import {
  RECORD_TYPES,
  ACTIVITY_SUBTYPES,
  PROFICIENCY_LEVELS,
  TECH_RELEVANCE,
  EVIDENCE_TYPES,
} from '../data/schema.js';
import { repo } from '../data/repository.js';
import { i18n } from '../services/i18n.js';

function createEl(tag, className, attrs) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        if (k === 'textContent') el.textContent = v;
        else if (k === 'value') el.value = v;
        else if (k === 'checked') el.checked = Boolean(v);
        else if (k === 'disabled') el.disabled = Boolean(v);
        else el.setAttribute(k, v);
      }
    });
  }
  return el;
}

function createFieldGroup(labelText, controlEl) {
  const group = createEl('div', 'form-group');
  const label = createEl('label', null, { textContent: labelText });
  group.appendChild(label);
  group.appendChild(controlEl);
  return group;
}

function createSelect(id, options, selectedValue, disabled) {
  const select = createEl('select', 'input', { id: id, disabled: disabled });
  options.forEach(opt => {
    const val = typeof opt === 'object' ? opt.value : opt;
    const text = typeof opt === 'object' ? opt.label : opt;
    const optionEl = createEl('option', null, { value: val, textContent: text });
    if (val === selectedValue) optionEl.selected = true;
    select.appendChild(optionEl);
  });
  return select;
}

function toEnumOptions(values) {
  return values.map(v => ({ value: v, label: i18n.tEnum(v) }));
}

export function openRecordEditor(container, { record = null, onSaved, onCancel }) {
  const state = repo.getState();
  const isEdit = Boolean(record);
  let currentType = record?.type || RECORD_TYPES.EXPERIENCE;

  let techRows = isEdit
    ? state.recordTechnologies
        .filter(l => l.record_id === record.id)
        .map(l => {
          const t = state.dictionaries.technologies.find(tech => tech.id === l.technology_id);
          return { ...l, techName: t ? t.name : '' };
        })
    : [];

  let techRowsContainer = null;

  function render() {
    container.innerHTML = '';

    const existingDomains = isEdit
      ? (record.domainIds || [])
          .map(id => state.dictionaries.domains.find(d => d.id === id)?.name)
          .filter(Boolean)
          .join(', ')
      : '';

    const existingLinks =
      isEdit && Array.isArray(record.links)
        ? record.links.map(l => (l.label ? l.label + ' | ' + l.url : l.url)).join('\n')
        : '';

    const form = createEl('form', 'editor-form', { id: 'recordForm' });

    const typeSelect = createSelect(
      'fieldType',
      toEnumOptions(Object.values(RECORD_TYPES)),
      currentType,
      isEdit
    );
    typeSelect.addEventListener('change', e => {
      syncTechRowsFromDOM();
      currentType = e.target.value;
      render();
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_type'), typeSelect));

    const titleInput = createEl('input', 'input', {
      type: 'text',
      id: 'fieldTitle',
      required: true,
      value: record?.title || '',
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_title'), titleInput));

    const dateRow = createEl('div', 'form-row');
    const startInput = createEl('input', 'input', {
      type: 'date',
      id: 'fieldStart',
      required: true,
      value: record?.startDate || '',
    });
    const endInput = createEl('input', 'input', {
      type: 'date',
      id: 'fieldEnd',
      value: record?.endDate || '',
    });
    dateRow.appendChild(createFieldGroup(i18n.t('lbl_start'), startInput));
    dateRow.appendChild(createFieldGroup(i18n.t('lbl_end'), endInput));
    form.appendChild(dateRow);

    appendTypeSpecificFields(form, currentType, record);

    const descArea = createEl('textarea', 'input', {
      id: 'fieldDesc',
      rows: '2',
      value: record?.description || '',
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_desc'), descArea));

    const domInput = createEl('input', 'input', {
      type: 'text',
      id: 'fieldDomains',
      placeholder: 'Quality Assurance, Test Automation',
      value: existingDomains,
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_domains'), domInput));

    const techGroup = createEl('div', 'form-group');
    const techHeader = createEl('div', 'form-header-row');
    techHeader.appendChild(createEl('label', null, { textContent: i18n.t('lbl_techs') }));

    const btnAddTech = createEl('button', 'btn btn--ghost btn--sm', {
      type: 'button',
      id: 'btnAddTechRow',
      textContent: i18n.t('btn_add_tech'),
    });
    btnAddTech.addEventListener('click', () => {
      syncTechRowsFromDOM();
      techRows.push({
        techName: '',
        proficiency_level: 'Applied',
        relevance: 'Primary',
        evidence_type: 'Professional Work',
        notes: '',
      });
      renderTechRows();
    });
    techHeader.appendChild(btnAddTech);
    techGroup.appendChild(techHeader);

    techRowsContainer = createEl('div', 'tech-rows', { id: 'techRowsContainer' });
    techGroup.appendChild(techRowsContainer);
    form.appendChild(techGroup);

    const linksArea = createEl('textarea', 'input', {
      id: 'fieldLinks',
      rows: '2',
      placeholder: 'GitHub | https://github.com...',
      value: existingLinks,
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_links'), linksArea));

    const notesArea = createEl('textarea', 'input', {
      id: 'fieldNotes',
      rows: '2',
      value: record?.notes || '',
    });
    form.appendChild(createFieldGroup(i18n.t('lbl_notes'), notesArea));

    const actionsRow = createEl('div', 'form-actions');
    const btnCancel = createEl('button', 'btn btn--ghost', {
      type: 'button',
      textContent: i18n.t('btn_cancel'),
    });
    btnCancel.addEventListener('click', onCancel);

    const btnSave = createEl('button', 'btn btn--primary', {
      type: 'submit',
      textContent: i18n.t('btn_save'),
    });

    actionsRow.appendChild(btnCancel);
    actionsRow.appendChild(btnSave);
    form.appendChild(actionsRow);

    form.addEventListener('submit', handleSubmit);
    container.appendChild(form);

    renderTechRows();
  }

  function appendTypeSpecificFields(form, type, rec) {
    if (type === RECORD_TYPES.EXPERIENCE) {
      const row = createEl('div', 'form-row');
      row.appendChild(
        createFieldGroup(
          i18n.t('lbl_company'),
          createEl('input', 'input', { type: 'text', id: 'fieldCompany', value: rec?.company || '' })
        )
      );
      row.appendChild(
        createFieldGroup(
          i18n.t('lbl_role'),
          createEl('input', 'input', { type: 'text', id: 'fieldRole', value: rec?.role || '' })
        )
      );
      form.appendChild(row);

      const cbGroup = createEl('div', 'form-group');
      const cbLabel = createEl('label', 'filter-checkbox');
      const cbInput = createEl('input', null, {
        type: 'checkbox',
        id: 'fieldIsCurrent',
        checked: Boolean(rec?.isCurrent),
      });
      cbLabel.appendChild(cbInput);
      cbLabel.appendChild(createEl('span', null, { textContent: i18n.t('lbl_current') }));
      cbGroup.appendChild(cbLabel);
      form.appendChild(cbGroup);

      form.appendChild(
        createFieldGroup(
          i18n.t('lbl_resp'),
          createEl('textarea', 'input', {
            id: 'fieldResponsibilities',
            rows: '2',
            value: rec?.responsibilities || '',
          })
        )
      );
      form.appendChild(
        createFieldGroup(
          i18n.t('lbl_achiev'),
          createEl('textarea', 'input', {
            id: 'fieldAchievements',
            rows: '2',
            value: rec?.achievements || '',
          })
        )
      );
      return;
    }

    if (type === RECORD_TYPES.ACTIVITY) {
      const row = createEl('div', 'form-row');
      row.appendChild(
        createFieldGroup(
          i18n.t('lbl_act_type'),
          createSelect(
            'fieldActivityType',
            toEnumOptions(ACTIVITY_SUBTYPES),
            rec?.activityType || ACTIVITY_SUBTYPES.at(0)
          )
        )
      );
      row.appendChild(
        createFieldGroup(
          i18n.t('lbl_format'),
          createEl('input', 'input', {
            type: 'text',
            id: 'fieldFormat',
            placeholder: 'Online / Offline',
            value: rec?.format || '',
          })
        )
      );
      form.appendChild(row);

      form.appendChild(
        createFieldGroup(
          i18n.t('lbl_org'),
          createEl('input', 'input', { type: 'text', id: 'fieldOrganizer', value: rec?.organizer || '' })
        )
      );
      form.appendChild(
        createFieldGroup(
          i18n.t('lbl_topics'),
          createEl('input', 'input', { type: 'text', id: 'fieldTopics', value: rec?.topics || '' })
        )
      );
      form.appendChild(
        createFieldGroup(
          i18n.t('lbl_takeaways'),
          createEl('textarea', 'input', {
            id: 'fieldTakeaways',
            rows: '2',
            value: rec?.takeaways || '',
          })
        )
      );
      return;
    }

    const row = createEl('div', 'form-row');
    row.appendChild(
      createFieldGroup(
        i18n.t('lbl_proj_type'),
        createSelect(
          'fieldProjectType',
          toEnumOptions(['Personal', 'Educational', 'Commercial']),
          rec?.projectType || 'Personal'
        )
      )
    );
    row.appendChild(
      createFieldGroup(
        i18n.t('lbl_status'),
        createSelect(
          'fieldStatus',
          toEnumOptions(['In Progress', 'Completed', 'Planned', 'Archived']),
          rec?.status || 'In Progress'
        )
      )
    );
    form.appendChild(row);

    form.appendChild(
      createFieldGroup(
        i18n.t('lbl_goals'),
        createEl('textarea', 'input', { id: 'fieldGoals', rows: '2', value: rec?.goals || '' })
)
);
form.appendChild(
createFieldGroup(
i18n.t('lbl_tasks'),
createEl('textarea', 'input', { id: 'fieldTasks', rows: '2', value: rec?.tasks || '' })
)
);
form.appendChild(
createFieldGroup(
i18n.t('lbl_results'),
createEl('textarea', 'input', { id: 'fieldResults', rows: '2', value: rec?.results || '' })
)
);
}
function renderTechRows() {
techRowsContainer.innerHTML = '';
const datalist = createEl('datalist', null, { id: 'techSuggestions' });
state.dictionaries.technologies.forEach(t => {
datalist.appendChild(createEl('option', null, { value: t.name }));
});
techRowsContainer.appendChild(datalist);
const levelOptions = PROFICIENCY_LEVELS.map(l => ({ value: l, label: i18n.tLevel(l) }));
const relOptions = toEnumOptions(TECH_RELEVANCE);
const evOptions = toEnumOptions(EVIDENCE_TYPES);
techRows.forEach((row, idx) => {
const card = createEl('div', 'tech-link-card');
card.dataset.idx = String(idx);
const topRow = createEl('div', 'tech-link-card__top');
const nameInput = createEl('input', 'input js-tech-name', {
type: 'text',
list: 'techSuggestions',
placeholder: 'Kafka, TypeScript, English...',
required: true,
value: row.techName || '',
});
const removeBtn = createEl('button', 'btn btn--icon js-remove-tech', {
type: 'button',
textContent: '✕',
});
removeBtn.addEventListener('click', () => {
syncTechRowsFromDOM();
techRows.splice(idx, 1);
renderTechRows();
});
topRow.appendChild(nameInput);
topRow.appendChild(removeBtn);
card.appendChild(topRow);
const midRow = createEl('div', 'form-row');
const lvlSelect = createSelect(null, levelOptions, row.proficiency_level || 'Applied');
lvlSelect.className = 'input js-tech-level';
const relSelect = createSelect(null, relOptions, row.relevance || 'Primary');
relSelect.className = 'input js-tech-rel';
midRow.appendChild(lvlSelect);
midRow.appendChild(relSelect);
card.appendChild(midRow);
const evSelect = createSelect(null, evOptions, row.evidence_type || 'Professional Work');
evSelect.className = 'input js-tech-ev';
card.appendChild(evSelect);
const noteInput = createEl('input', 'input js-tech-notes', {
type: 'text',
placeholder: i18n.t('lbl_notes'),
value: row.notes || '',
});
card.appendChild(noteInput);
techRowsContainer.appendChild(card);
});
}
function syncTechRowsFromDOM() {
const cards = techRowsContainer.querySelectorAll('.tech-link-card');
techRows = Array.from(cards).map((card, i) => ({
...techRows.at(i),
techName: card.querySelector('.js-tech-name').value.trim(),
proficiency_level: card.querySelector('.js-tech-level').value,
relevance: card.querySelector('.js-tech-rel').value,
evidence_type: card.querySelector('.js-tech-ev').value,
notes: card.querySelector('.js-tech-notes').value.trim(),
}));
}
function handleSubmit(e) {
e.preventDefault();
syncTechRowsFromDOM();
const domainNames = container
.querySelector('#fieldDomains')
.value.split(',')
.map(s => s.trim())
.filter(Boolean);
const domainIds = domainNames.map(name => repo.ensureDomain(name).id);
const links = container
.querySelector('#fieldLinks')
.value.split('\n')
.map(line => line.trim())
.filter(Boolean)
.map(line => {
const parts = line.split('|').map(p => p.trim());
return parts.length > 1 ? { label: parts.at(0), url: parts.at(1) } : { label: parts.at(0), url: parts.at(0) };
});
const preparedLinks = techRows
.filter(r => r.techName)
.map(r => {
const techObj = repo.ensureTechnology(r.techName);
return {
id: r.id,
technology_id: techObj.id,
proficiency_level: r.proficiency_level,
relevance: r.relevance,
evidence_type: r.evidence_type,
notes: r.notes,
};
});
const payload = {
id: record?.id,
title: container.querySelector('#fieldTitle').value.trim(),
startDate: container.querySelector('#fieldStart').value,
endDate: container.querySelector('#fieldEnd').value || null,
description: container.querySelector('#fieldDesc').value.trim(),
domainIds,
links,
notes: container.querySelector('#fieldNotes').value.trim(),
company: container.querySelector('#fieldCompany')?.value.trim(),
role: container.querySelector('#fieldRole')?.value.trim(),
isCurrent: container.querySelector('#fieldIsCurrent')?.checked,
responsibilities: container.querySelector('#fieldResponsibilities')?.value.trim(),
achievements: container.querySelector('#fieldAchievements')?.value.trim(),
activityType: container.querySelector('#fieldActivityType')?.value,
format: container.querySelector('#fieldFormat')?.value.trim(),
organizer: container.querySelector('#fieldOrganizer')?.value.trim(),
topics: container.querySelector('#fieldTopics')?.value.trim(),
takeaways: container.querySelector('#fieldTakeaways')?.value.trim(),
projectType: container.querySelector('#fieldProjectType')?.value,
status: container.querySelector('#fieldStatus')?.value,
goals: container.querySelector('#fieldGoals')?.value.trim(),
tasks: container.querySelector('#fieldTasks')?.value.trim(),
results: container.querySelector('#fieldResults')?.value.trim(),
};
const saved = repo.saveRecord(currentType, payload, preparedLinks);
onSaved(saved);
}
render();
}
