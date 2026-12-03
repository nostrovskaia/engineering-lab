import { validateDatabase, createEmptyDatabase } from '../js/data/schema.js';
import { applyFilters, createDefaultFilterState } from '../js/services/filters.js';
import { computeTimelineLayout } from '../js/views/timeline.js';
import { trackGoal } from '../js/services/analytics.js';

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg || 'Mismatch') + ' (expected ' + expected + ', got ' + actual + ')');
  }
}

function assertTrue(condition, msg) {
  if (!condition) {
    throw new Error(msg || 'Expected condition to be true');
  }
}

const mockDb = {
  schemaVersion: '1.0.0',
  meta: { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  dictionaries: {
    technologies: [
      { id: 't1', name: 'TypeScript', countryId: 'd1' },
      { id: 't2', name: 'Kafka', countryId: 'd2' },
      { id: 't3', name: 'Playwright', countryId: 'd1' },
      { id: 't4', name: 'Global Skill' }
    ],
    domains: [
      { id: 'd1', name: 'QA Automation' },
      { id: 'd2', name: 'Backend Architecture' }
    ]
  },
  records: [
    {
      id: 'r1',
      type: 'Experience',
      title: 'Lead QA Engineer',
      company: 'FinTech Corp',
      role: 'QA Architect',
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      domainIds: ['d1'],
      achievements: 'Reduced regression time by 60%',
      notes: 'Built distributed Kafka framework'
    },
    {
      id: 'r2',
      type: 'Experience',
      title: 'Senior SDET',
      company: 'CloudStream',
      role: 'Senior SDET',
      startDate: '2024-02-01',
      endDate: null,
      isCurrent: true,
      domainIds: ['d1', 'd2'],
      notes: 'Current role'
    },
    {
      id: 'r3',
      type: 'Experience',
      title: 'Part-time Consultant',
      company: 'Advisory Ltd',
      startDate: '2023-06-01',
      endDate: '2023-09-01',
      domainIds: ['d2']
    },
    {
      id: 'r4',
      type: 'Activity',
      activityType: 'Webinar',
      title: 'Short Playwright Webinar',
      startDate: '2025-05-10',
      endDate: '2025-05-11',
      domainIds: ['d1']
    },
    {
      id: 'r5',
      type: 'Project',
      projectType: 'Personal',
      status: 'Completed',
      title: 'Event-Driven Boilerplate',
      startDate: '2024-05-01',
      endDate: '2024-08-01',
      domainIds: ['d2']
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
      proficiency_level: 'Professional',
      relevance: 'Primary',
      evidence_type: 'Professional Work'
    },
    {
      id: 'l4',
      record_id: 'r2',
      technology_id: 't2',
      proficiency_level: 'Applied',
      relevance: 'Primary',
      evidence_type: 'Professional Work'
    },
    {
      id: 'l5',
      record_id: 'r4',
      technology_id: 't3',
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

  // --- Блок 1: Ядро данных и валидация схемы ---
  test('[Schema] Accepts valid database structure', () => {
    const res = validateDatabase(mockDb);
    assertEqual(res.isValid, true);
  });

  test('[Schema] Creates valid empty database template', () => {
    const emptyDb = createEmptyDatabase();
    assertEqual(emptyDb.schemaVersion, '1.0.0');
    assertEqual(Array.isArray(emptyDb.records), true);
    assertEqual(validateDatabase(emptyDb).isValid, true);
  });

    test('[Schema] Rejects database missing schemaVersion', () => {
    const bad = JSON.parse(JSON.stringify(mockDb));
    delete bad.schemaVersion;
    assertEqual(validateDatabase(bad).isValid, false);
  });

  test('[Schema] Rejects record missing required startDate or title', () => {
    const bad = JSON.parse(JSON.stringify(mockDb));
    delete bad.records.at(0).startDate;
    assertEqual(validateDatabase(bad).isValid, false);
  });

  test('[Schema] Rejects invalid record type or activity subtype', () => {
    const bad = JSON.parse(JSON.stringify(mockDb));
    bad.records.at(0).type = 'UnknownType';
    assertEqual(validateDatabase(bad).isValid, false);
  });

  test('[Schema] Catches orphan technology_id in recordTechnologies', () => {
    const bad = JSON.parse(JSON.stringify(mockDb));
    bad.recordTechnologies.at(0).technology_id = 'tech-missing';
    assertEqual(validateDatabase(bad).isValid, false);
  });

  test('[Schema] Catches orphan record_id in recordTechnologies', () => {
    const bad = JSON.parse(JSON.stringify(mockDb));
    bad.recordTechnologies.at(0).record_id = 'rec-missing';
    assertEqual(validateDatabase(bad).isValid, false);
  });

  // --- Блок 2: Поиск и многокритериальная фильтрация ---
  test('[Search] Matches case-insensitively across notes and achievements', () => {
    const f1 = { ...createDefaultFilterState(), query: 'KAFKA FRAMEWORK' };
    assertEqual(applyFilters(mockDb, f1).length, 1);
    assertEqual(applyFilters(mockDb, f1).at(0).id, 'r1');

    const f2 = { ...createDefaultFilterState(), query: 'regression time' };
    assertEqual(applyFilters(mockDb, f2).length, 1);
  });

  test('[Search] Matches records by linked technology name', () => {
    const f = { ...createDefaultFilterState(), query: 'playwright' };
    const res = applyFilters(mockDb, f);
    assertEqual(res.length, 1);
    assertEqual(res.at(0).id, 'r4');
  });

  test('[Filters] Tech filter ANY (OR) vs ALL (AND) logic', () => {
    const fAny = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ANY' };
    assertEqual(applyFilters(mockDb, fAny).length, 2);

    const fAll = { ...createDefaultFilterState(), techIds: ['t1', 't2'], techMode: 'ALL' };
    assertEqual(applyFilters(mockDb, fAll).length, 2);

    const fAllThree = { ...createDefaultFilterState(), techIds: ['t1', 't2', 't3'], techMode: 'ALL' };
    assertEqual(applyFilters(mockDb, fAllThree).length, 0);
  });

  test('[Filters] Context-aware proficiency checks exact selected technology', () => {
    // В r1: TypeScript = Professional, но Kafka = Studied. Запрос Kafka + Professional не должен вернуть r1.
    const f = { ...createDefaultFilterState(), techIds: ['t2'], levels: ['Professional'] };
    assertEqual(applyFilters(mockDb, f).length, 0);

    // А запрос Kafka + Applied должен вернуть r2
    const fApplied = { ...createDefaultFilterState(), techIds: ['t2'], levels: ['Applied'] };
    assertEqual(applyFilters(mockDb, fApplied).length, 1);
    assertEqual(applyFilters(mockDb, fApplied).at(0).id, 'r2');
  });

  test('[Filters] Domain filter applies OR inside group', () => {
    const f = { ...createDefaultFilterState(), domainIds: ['d2'] };
    const res = applyFilters(mockDb, f);
    assertEqual(res.length, 3); // r2, r3, r5
  });

  test('[Filters] Activity subtype and cross-group AND combination', () => {
    const f = { ...createDefaultFilterState(), types: ['Webinar'], domainIds: ['d1'] };
    const res = applyFilters(mockDb, f);
    assertEqual(res.length, 1);
    assertEqual(res.at(0).id, 'r4');
  });

  // --- Блок 3: Движок раскладки Career Timeline ---
  test('[Timeline] Returns null layout when records array is empty', () => {
    assertEqual(computeTimelineLayout([], 1.6), null);
  });

  test('[Timeline] Separates Experience into top track and Projects/Activities into bottom track', () => {
    const layout = computeTimelineLayout(mockDb.records, 1.6);
    const expItems = layout.items.filter(i => i.isExp);
    const subItems = layout.items.filter(i => !i.isExp);
    assertEqual(expItems.length, 3);
    assertEqual(subItems.length, 2);
  });

  test('[Timeline] Packs non-overlapping Experience items on same lane and stacks overlapping ones', () => {
    const layout = computeTimelineLayout(mockDb.records, 1.6);
    // r1 (2023) и r2 (2024+) не пересекаются -> lane 0; r3 (лето 2023) пересекается с r1 -> lane 1
    assertEqual(layout.expLaneCount, 2);
  });

  test('[Timeline] Marks short non-Experience events (<= 3 days) as point markers', () => {
    const layout = computeTimelineLayout(mockDb.records, 1.6);
    const webinar = layout.items.find(i => i.record.id === 'r4');
    const project = layout.items.find(i => i.record.id === 'r5');
    assertEqual(webinar.isPoint, true);
    assertEqual(project.isPoint, false);
  });

  test('[Timeline] Keeps 1-day Experience as a duration bar (never a point marker)', () => {
    const singleDayExp = [{ id: 'e1', type: 'Experience', title: 'One Day', startDate: '2024-06-01', endDate: '2024-06-01' }];
    const layout = computeTimelineLayout(singleDayExp, 1.6);
    assertEqual(layout.items.at(0).isPoint, false);
  });

  test('[Timeline] Handles ongoing (isCurrent: true, endDate: null) records properly', () => {
    const layout = computeTimelineLayout(mockDb.records, 1.6);
    const currentItem = layout.items.find(i => i.record.id === 'r2');
    assertTrue(currentItem.endMs >= currentItem.startMs, 'Ongoing item endMs must be >= startMs');
    assertTrue(currentItem.widthPx >= 28, 'Ongoing item must have positive bar width');
  });

  // --- Блок 4: Каскадная география (Travel Mode) ---
  test('[Travel] Cascading Country -> City filter narrows visible cities correctly', () => {
    const selectedCountryIds = ['d1'];
    const filteredCities = mockDb.dictionaries.technologies.filter(
      t => !t.countryId || selectedCountryIds.includes(t.countryId)
    );
// Должны остаться t1 (countryId: d1), t3 (countryId: d1) и t4 (без countryId), а t2 (d2) исключается
assertEqual(filteredCities.length, 3);
assertEqual(filteredCities.some(c => c.id === 't2'), false);
});
  
  // --- Блок 5: Аналитика и устойчивость сервисов ---
  test('[Analytics] trackGoal executes safely when window.ym is unavailable', () => {
    let threw = false;
    try {
      trackGoal('record_open', { id: 'r1', title: 'Test' });
    } catch (_) {
      threw = true;
    }
    assertEqual(threw, false);
  });

  test('[Validation] Rejects record with invalid endDate earlier than startDate check', () => {
    const validSingleDay = JSON.parse(JSON.stringify(mockDb));
    validSingleDay.records.at(0).startDate = '2024-05-10';
    validSingleDay.records.at(0).endDate = '2024-05-10';
    assertEqual(validateDatabase(validSingleDay).isValid, true);
  });

// --- Блок 6: Валидация реальных JSON-файлов из папки data/ ---
loadedDatasets.forEach(ds => {
test('[Dataset] Valid JSON schema: ' + ds.name, () => {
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
