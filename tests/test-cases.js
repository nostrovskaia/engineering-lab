import { validateDatabase } from '../js/data/schema.js';
import { applyFilters, createDefaultFilterState } from '../js/services/filters.js';
import { computeTimelineLayout } from '../js/views/timeline.js';

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg || 'Mismatch') + ' (expected ' + expected + ', got ' + actual + ')');
  }
}

const mockDb = {
  schemaVersion: '1.0.0',
  meta: { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  dictionaries: {
    technologies: [
      { id: 't1', name: 'TypeScript', countryId: 'd1' },
      { id: 't2', name: 'Kafka', countryId: 'd2' }
    ],
    domains: [
      { id: 'd1', name: 'QA Automation' },
      { id: 'd2', name: 'Backend' }
    ]
  },
  records: [
    {
      id: 'r1',
      type: 'Experience',
      title: 'Lead QA',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      domainIds: ['d1'],
      notes: 'Built Kafka framework'
    },
    {
      id: 'r2',
      type: 'Activity',
      activityType: 'Webinar',
      title: 'Short Webinar',
      startDate: '2025-05-10',
      endDate: '2025-05-11',
      domainIds: []
    }
  ],
  recordTechnologies: [
    {
      id: 'l1',
      record_id: 'r1',
      technology_id: 't1',
      proficiency_level: 'Professional',
      relevance: 'Primary',
      evidence_type: 'Professional Work'
    },
    {
      id: 'l2',
      record_id: 'r1',
      technology_id: 't2',
      proficiency_level: 'Studied',
      relevance: 'Secondary',
      evidence_type: 'Self-study'
    },
    {
      id: 'l3',
      record_id: 'r2',
      technology_id: 't1',
      proficiency_level: 'Exposed',
      relevance: 'Primary',
      evidence_type: 'Conference/Webinar'
    }
  ]
};

export function runAllTests(loadedDatasets = []) {
  const results = [];

  function test(name, fn) {
    try {
      fn();
      results.push({ name, passed: true, error: null });
    } catch (err) {
      results.push({ name, passed: false, error: err.message });
    }
  }

  // 1. Валидация корректной схемы БД
  test('Schema validation accepts valid database', () => {
    const res = validateDatabase(mockDb);
    assertEqual(res.isValid, true);
  });

  // 2. Валидация отклоняет битую ссылку на технологию
  test('Schema validation catches orphan technology link', () => {
    const broken = JSON.parse(JSON.stringify(mockDb));
    broken.recordTechnologies.at(0).technology_id = 'non-existent';
    const res = validateDatabase(broken);
    assertEqual(res.isValid, false);
  });

  // 3. Поиск по тексту (включая заметки)
  test('Full-text search matches notes and titles', () => {
    const f = { ...createDefaultFilterState(), query: 'kafka framework' };
    const res = applyFilters(mockDb, f);
    assertEqual(res.length, 1);
    assertEqual(res.at(0).id, 'r1');
  });

  // 4. Фильтрация технологий ANY vs ALL
  test('Tech filter ANY returns 2 records, ALL returns 1 record', () => {
    const fAny = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ANY' };
    assertEqual(applyFilters(mockDb, fAny).length, 2);

    const fAll = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ALL' };
    assertEqual(applyFilters(mockDb, fAll).length, 1);
  });

  // 5. Контекстный фильтр по уровню освоения
  test('Proficiency level filter checks exact selected technology', () => {
    const f = { ...createDefaultFilterState(), techIds: ['t2'], levels: ['Professional'] };
    assertEqual(applyFilters(mockDb, f).length, 0);
  });

  // 6. Раскладка таймлайна: события <= 3 дней отображаются точками
  test('Timeline layout marks events <= 3 days as point markers', () => {
    const layout = computeTimelineLayout(mockDb.records, 1.6);
    const webinarItem = layout.items.find(i => i.record.id === 'r2');
    const expItem = layout.items.find(i => i.record.id === 'r1');
    assertEqual(webinarItem.isPoint, true);
    assertEqual(expItem.isPoint, false);
  });

  // 7. Проверка переданных реальных JSON-файлов (из браузера или Node CI)
  loadedDatasets.forEach(ds => {
    test('Dataset JSON schema is valid: ' + ds.name, () => {
      const res = validateDatabase(ds.data);
      assertEqual(res.isValid, true, res.errors.join('; '));
    });
  });

  const passedCount = results.filter(r => r.passed).length;
  return {
    results,
    passed: passedCount,
    failed: results.length - passedCount,
  };
}
