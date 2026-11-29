import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateDatabase } from '../js/data/schema.js';
import { applyFilters, createDefaultFilterState } from '../js/services/filters.js';
import { computeTimelineLayout } from '../js/views/timeline.js';

let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('✓ PASS:', name);
  } catch (err) {
    console.error('✕ FAIL:', name);
    console.error('  ->', err.message);
    process.exitCode = 1;
  }
}

const mockDb = {
  schemaVersion: '1.0.0',
  meta: { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  dictionaries: {
    technologies: [
      { id: 't1', name: 'TypeScript' },
      { id: 't2', name: 'Kafka' }
    ],
    domains: [{ id: 'd1', name: 'QA Automation' }]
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

// 1. Валидация корректной базы
test('Schema validation accepts valid database', () => {
  const res = validateDatabase(mockDb);
  assert.equal(res.isValid, true);
});

// 2. Валидация отклоняет битую ссылку на технологию
test('Schema validation catches orphan technology link', () => {
  const broken = JSON.parse(JSON.stringify(mockDb));
  broken.recordTechnologies.at(0).technology_id = 'non-existent';
  const res = validateDatabase(broken);
  assert.equal(res.isValid, false);
});

// 3. Поиск по тексту (включая заметки)
test('Full-text search matches notes and titles', () => {
  const f = { ...createDefaultFilterState(), query: 'kafka framework' };
  const res = applyFilters(mockDb, f);
  assert.equal(res.length, 1);
  assert.equal(res.at(0).id, 'r1');
});

// 4. Фильтр технологий ANY vs ALL
test('Tech filter ANY returns 2 records, ALL returns 1 record', () => {
  const fAny = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ANY' };
  assert.equal(applyFilters(mockDb, fAny).length, 2);

  const fAll = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ALL' };
  assert.equal(applyFilters(mockDb, fAll).length, 1);
});

// 5. Контекстный фильтр по уровню освоения
test('Proficiency level filter checks exact selected technology', () => {
  const f = { ...createDefaultFilterState(), techIds: ['t2'], levels: ['Professional'] };
  assert.equal(applyFilters(mockDb, f).length, 0);
});

// 6. Раскладка таймлайна: короткий вебинар (<= 3 дней) определяется как точка
test('Timeline layout marks events <= 3 days as point markers', () => {
  const layout = computeTimelineLayout(mockDb.records, 1.6);
  const webinarItem = layout.items.find(i => i.record.id === 'r2');
  const expItem = layout.items.find(i => i.record.id === 'r1');
  assert.equal(webinarItem.isPoint, true);
  assert.equal(expItem.isPoint, false);
});

// 7. Проверка реальных JSON-файлов в папке data/ (если они существуют)
for (const filePath of ['./data/sample-data-ru.json', './data/sample-data-en.json']) {
  if (fs.existsSync(filePath)) {
    test('Production dataset is valid: ' + filePath, () => {
      const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const res = validateDatabase(content);
      assert.equal(res.isValid, true, res.errors.join('; '));
    });
  }
}

console.log('\nTotal passed:', passed);
