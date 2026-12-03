import { i18n } from '../services/i18n.js';

function truncateLabel(text, maxLen = 38) {
  if (!text || text.length <= maxLen) return text || '';
  return text.slice(0, maxLen).trim() + '…';
}

export function computeTimelineLayout(records, pixelsPerDay) {
  if (!records || records.length === 0) return null;

  const msPerDay = 86400000;
  const todayMs = Date.now();
  let minMs = todayMs;
  let maxMs = todayMs;

    records.forEach(rec => {
    const start = new Date(rec.startDate).getTime();
    const statusLower = String(rec.status || '').trim().toLowerCase();
    const isOngoing =
      Boolean(rec.isCurrent) ||
      statusLower === 'in progress' ||
      statusLower === 'в процессе' ||
      ((rec.type === 'Project' || rec.type === 'Experience') && !rec.endDate);
    const end = isOngoing ? todayMs : rec.endDate ? new Date(rec.endDate).getTime() : start;
    if (start < minMs) minMs = start;
    if (end > maxMs) maxMs = end;
  });
  
    const end = isOngoing ? todayMs : r.endDate ? new Date(r.endDate).getTime() : start;
    if (start < minMs) minMs = start;
    if (end > maxMs) maxMs = end;
  });

  minMs -= 60 * msPerDay;
  maxMs += 90 * msPerDay;

  const totalDays = Math.max(30, Math.ceil((maxMs - minMs) / msPerDay));
  const totalWidth = Math.max(900, Math.round(totalDays * pixelsPerDay));

  const expRecords = records
    .filter(r => r.type === 'Experience')
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const subRecords = records
    .filter(r => r.type !== 'Experience')
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  const expLanes = [];
  const items = [];

  expRecords.forEach(rec => {
    const startMs = new Date(rec.startDate).getTime();
        const statusLower = String(rec.status || '').trim().toLowerCase();
    const isOngoing =
      Boolean(rec.isCurrent) ||
      statusLower === 'in progress' ||
      statusLower === 'в процессе' ||
      ((rec.type === 'Project' || rec.type === 'Experience') && !rec.endDate);
    const endMs = isOngoing ? todayMs : rec.endDate ? new Date(rec.endDate).getTime() : startMs;
    const durationDays = Math.max(1, (endMs - startMs) / msPerDay);

    const leftPx = ((startMs - minMs) / msPerDay) * pixelsPerDay;
    const widthPx = Math.max(28, durationDays * pixelsPerDay);

    let laneIndex = expLanes.findIndex(laneEnd => laneEnd + 16 < leftPx);
    if (laneIndex === -1) {
      laneIndex = expLanes.length;
      expLanes.push(leftPx + widthPx);
    } else {
      expLanes[laneIndex] = leftPx + widthPx;
    }

    items.push({ record: rec, isExp: true, isPoint: false, laneIndex, leftPx, widthPx, startMs, endMs });
  });

  subRecords.forEach((rec, idx) => {
    const startMs = new Date(rec.startDate).getTime();
        const statusLower = String(rec.status || '').trim().toLowerCase();
    const isOngoing =
      Boolean(rec.isCurrent) ||
      statusLower === 'in progress' ||
      statusLower === 'в процессе' ||
      ((rec.type === 'Project' || rec.type === 'Experience') && !rec.endDate);

    const endMs = isOngoing ? todayMs : rec.endDate ? new Date(rec.endDate).getTime() : startMs;
    const durationDays = Math.max(0, (endMs - startMs) / msPerDay);
    const isPoint = durationDays <= 3;

    const leftPx = ((startMs - minMs) / msPerDay) * pixelsPerDay;
    const widthPx = isPoint ? 14 : Math.max(24, durationDays * pixelsPerDay);

    items.push({ record: rec, isExp: false, isPoint, laneIndex: idx, leftPx, widthPx, startMs, endMs });
  });

  return {
    minMs,
    maxMs,
    todayMs,
    totalWidth,
    expLaneCount: Math.max(1, expLanes.length),
    subLaneCount: Math.max(1, subRecords.length),
    items,
  };
}

export function renderTimeline(container, state, { zoom, selectedId, onSelectRecord }) {
  const prevScrollLeft = container.scrollLeft;
  const pixelsPerDay = 1.6 * zoom;
  const layout = computeTimelineLayout(state.records, pixelsPerDay);

  if (!layout) {
    container.innerHTML = '<div class="empty-state"><p>' + i18n.t('empty_filter') + '</p></div>';
    return;
  }

  const msPerDay = 86400000;
  const laneHeight = 46;
  const headerOffset = 44;
  const expSectionHeight = layout.expLaneCount * laneHeight + 36;
  const contentHeight = headerOffset + expSectionHeight + layout.subLaneCount * laneHeight + 80;
  const totalHeight = Math.max(container.clientHeight || 0, contentHeight);

  const startYear = new Date(layout.minMs).getFullYear();
  const endYear = new Date(layout.maxMs).getFullYear();
  const months =
    i18n.getUiLang() === 'ru'
      ? ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  let gridHtml = '';
  for (let y = startYear; y <= endYear; y++) {
    const yearMs = new Date(y + '-01-01').getTime();
    if (yearMs >= layout.minMs && yearMs <= layout.maxMs) {
      const x = ((yearMs - layout.minMs) / msPerDay) * pixelsPerDay;
      gridHtml +=
        '<div class="tl-year-marker" style="left: ' +
        x +
        'px; height: ' +
        totalHeight +
        'px;"><span>' +
        y +
        '</span></div>';
    }

    if (zoom >= 1.5) {
      for (let m = 1; m < 12; m++) {
        const monthMs = new Date(y, m, 1).getTime();
        if (monthMs >= layout.minMs && monthMs <= layout.maxMs) {
          const mx = ((monthMs - layout.minMs) / msPerDay) * pixelsPerDay;
          gridHtml +=
            '<div class="tl-year-marker tl-month-marker" style="left: ' +
            mx +
            'px; height: ' +
            totalHeight +
            'px;"><span>' +
            months[m] +
            '</span></div>';
        }
      }
    }
  }

  const todayX = ((layout.todayMs - layout.minMs) / msPerDay) * pixelsPerDay;
  const todayHtml =
    '<div class="tl-today-line" style="left: ' +
    todayX +
    'px;"><span class="tl-today-label">' +
    i18n.t('today') +
    '</span></div>';

  let itemsHtml = '';
  layout.items.forEach(item => {
    const topPx = item.isExp
      ? headerOffset + 24 + item.laneIndex * laneHeight
      : headerOffset + expSectionHeight + 24 + item.laneIndex * laneHeight;

    const typeClass =
      item.record.type === 'Experience'
        ? 'tl-item--exp'
        : item.record.type === 'Project'
        ? 'tl-item--proj'
        : 'tl-item--act';

    const selectedClass = item.record.id === selectedId ? ' tl-item--selected' : '';
    const fullTitle = escapeHtml(item.record.title);
    const shortTitle = escapeHtml(truncateLabel(item.record.title, 38));

    if (item.isPoint) {
      itemsHtml +=
        '<div class="tl-item tl-item--point ' +
        typeClass +
        selectedClass +
        '" data-id="' +
        item.record.id +
        '" style="left: ' +
        item.leftPx +
        'px; top: ' +
        (topPx + 9) +
        'px;" title="' +
        fullTitle +
        ' (' +
        item.record.startDate +
        ')">' +
        '<span class="tl-point-label">' +
        shortTitle +
        '</span></div>';
    } else {
      itemsHtml +=
        '<div class="tl-item ' +
        typeClass +
        selectedClass +
        '" data-id="' +
        item.record.id +
        '" style="left: ' +
        item.leftPx +
        'px; top: ' +
        topPx +
        'px; width: ' +
        item.widthPx +
        'px;" title="' +
        fullTitle +
        '">' +
        '<span class="tl-item__title">' +
        shortTitle +
        '</span></div>';
    }
  });

  container.innerHTML =
    '<div class="tl-track" style="width: ' +
    layout.totalWidth +
    'px; height: ' +
    totalHeight +
    'px;">' +
    '<div class="tl-axis">' +
    gridHtml +
    '</div>' +
    todayHtml +
    '<div class="tl-section-label" style="top: ' +
    headerOffset +
    'px;">' +
    i18n.t('sec_exp') +
    '</div>' +
    '<div class="tl-section-label" style="top: ' +
    (headerOffset + expSectionHeight) +
    'px;">' +
    i18n.t('sec_sub') +
    '</div>' +
    itemsHtml +
    '</div>';

  container.scrollLeft = prevScrollLeft;

  container.querySelectorAll('.tl-item').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      onSelectRecord(el.dataset.id);
    });
  });

  if (!container.dataset.dragInit) {
    initDragToScroll(container);
    container.dataset.dragInit = '1';
  }
}

function initDragToScroll(container) {
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  container.addEventListener('mousedown', e => {
    if (e.target.closest('.tl-item')) return;
    isDown = true;
    container.style.cursor = 'grabbing';
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });

  container.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.4;
    container.scrollLeft = scrollLeft - walk;
  });

  let touchStartX = 0;
  let touchScrollLeft = 0;

  container.addEventListener(
    'touchstart',
    e => {
      if (e.target.closest('.tl-item') || e.touches.length !== 1) return;
      touchStartX = e.touches.at(0).pageX;
      touchScrollLeft = container.scrollLeft;
    },
    { passive: true }
  );

  container.addEventListener(
    'touchmove',
    e => {
      if (!touchStartX || e.touches.length !== 1) return;
      const walk = (e.touches.at(0).pageX - touchStartX) * 1.2;
      container.scrollLeft = touchScrollLeft - walk;
    },
    { passive: true }
  );

  container.addEventListener('touchend', () => {
    touchStartX = 0;
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
