import { RECORD_TYPES } from '../data/schema.js';
import { exportSingleRecord } from '../services/import-export.js';
import { i18n } from '../services/i18n.js';

export function openRecordDetails(container, state, recordId, { onEdit, onDelete }) {
  const rec = state.records.find(r => r.id === recordId);
  if (!rec) {
    container.innerHTML = '';
    return;
  }

  const domains = (rec.domainIds || [])
    .map(id => state.dictionaries.domains.find(d => d.id === id)?.name)
    .filter(Boolean);

  const techLinks = state.recordTechnologies
    .filter(l => l.record_id === rec.id)
    .map(l => {
      const tech = state.dictionaries.technologies.find(t => t.id === l.technology_id);
      return { ...l, techName: tech ? tech.name : 'Unknown' };
    });

  let specificHtml = '';

  if (rec.type === RECORD_TYPES.EXPERIENCE) {
    specificHtml =
      '<div class="details-meta">' +
      escapeHtml(rec.company || '') +
      (rec.role ? ' · ' + escapeHtml(rec.role) : '') +
      '</div>' +
      renderBlock(i18n.t('lbl_resp'), rec.responsibilities) +
      renderBlock(i18n.t('lbl_achiev'), rec.achievements);
  } else if (rec.type === RECORD_TYPES.ACTIVITY) {
    specificHtml =
      '<div class="details-meta">' +
      escapeHtml(i18n.tEnum(rec.activityType || '')) +
      (rec.organizer ? ' · ' + escapeHtml(rec.organizer) : '') +
      (rec.format ? ' (' + escapeHtml(rec.format) + ')' : '') +
      '</div>' +
      renderBlock(i18n.t('lbl_topics'), rec.topics) +
      renderBlock(i18n.t('lbl_takeaways'), rec.takeaways);
  } else {
    specificHtml =
      '<div class="details-meta">' +
      escapeHtml(i18n.tEnum(rec.projectType || '')) +
      ' · ' +
      escapeHtml(i18n.tEnum(rec.status || '')) +
      '</div>' +
      renderBlock(i18n.t('lbl_goals'), rec.goals) +
      renderBlock(i18n.t('lbl_tasks'), rec.tasks) +
      renderBlock(i18n.t('lbl_results'), rec.results);
  }

  const linksHtml =
    Array.isArray(rec.links) && rec.links.length > 0
      ? '<div class="details-block"><h4>' +
        escapeHtml(i18n.t('lbl_materials')) +
        '</h4><ul class="details-links">' +
        rec.links
          .map(
            l =>
              '<li><a href="' +
              escapeHtml(l.url) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(l.label || l.url) +
              '</a></li>'
          )
          .join('') +
        '</ul></div>'
      : '';

  const techBadgesHtml =
    techLinks.length > 0
      ? techLinks
          .map(
            l =>
              '<div class="detail-tech-item">' +
              '<div class="detail-tech-item__head">' +
              '<strong>' +
              escapeHtml(l.techName) +
              '</strong>' +
              '<span class="badge">' +
              escapeHtml(i18n.tLevel(l.proficiency_level)) +
              '</span>' +
              '</div>' +
              '<div class="detail-tech-item__sub">' +
              escapeHtml(i18n.t('lbl_role_short')) +
              ': ' +
              escapeHtml(i18n.tEnum(l.relevance)) +
              ' · ' +
              escapeHtml(i18n.t('lbl_evidence_short')) +
              ': ' +
              escapeHtml(i18n.tEnum(l.evidence_type)) +
              '</div>' +
              (l.notes ? '<div class="detail-tech-item__note">' + escapeHtml(l.notes) + '</div>' : '') +
              '</div>'
          )
          .join('')
      : '<p class="text-muted">' + escapeHtml(i18n.t('no_tech_linked')) + '</p>';

  const typeSubBadge =
    rec.type === RECORD_TYPES.ACTIVITY && rec.activityType
      ? ' · ' + escapeHtml(i18n.tEnum(rec.activityType))
      : '';

  container.innerHTML =
    '<div class="details-view">' +
    '<div class="details-top">' +
    '<span class="badge badge--type">' +
    escapeHtml(i18n.tEnum(rec.type)) +
    typeSubBadge +
    '</span>' +
    '<span class="details-dates">' +
    escapeHtml(rec.startDate) +
    ' — ' +
    escapeHtml(rec.endDate || i18n.t('present_time')) +
    '</span>' +
    '</div>' +
    '<h2 class="details-title">' +
    escapeHtml(rec.title) +
    '</h2>' +
    specificHtml +
    renderBlock(i18n.t('lbl_desc'), rec.description) +
    renderBlock(i18n.t('filter_domains'), domains.length ? domains.join(', ') : i18n.t('not_specified')) +
    '<div class="details-block"><h4>' +
    escapeHtml(i18n.t('lbl_stack')) +
    '</h4><div class="detail-tech-list">' +
    techBadgesHtml +
    '</div></div>' +
    linksHtml +
    renderBlock(i18n.t('lbl_notes'), rec.notes) +
    '<div class="details-actions edit-only">' +
    '<button type="button" id="btnDetailEdit" class="btn btn--primary">' +
    escapeHtml(i18n.t('btn_edit')) +
    '</button>' +
    '<button type="button" id="btnDetailExport" class="btn btn--ghost">' +
    escapeHtml(i18n.t('btn_export')) +
    '</button>' +
    '<button type="button" id="btnDetailDelete" class="btn btn--ghost" style="color: #f87171;">' +
    escapeHtml(i18n.t('btn_delete')) +
    '</button>' +
    '</div>' +
    '</div>';

  document.getElementById('btnDetailEdit')?.addEventListener('click', () => onEdit(rec));
  document.getElementById('btnDetailExport')?.addEventListener('click', () => exportSingleRecord(rec.id));
  document.getElementById('btnDetailDelete')?.addEventListener('click', () => {
    if (confirm(i18n.t('confirm_delete') + ' «' + rec.title + '»?')) {
      onDelete(rec.id);
    }
  });
}

function renderBlock(title, text) {
  if (!text) return '';
  return (
    '<div class="details-block"><h4>' +
    escapeHtml(title) +
    '</h4><p>' +
    escapeHtml(text).replace(/\n/g, '<br>') +
    '</p></div>'
  );
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
