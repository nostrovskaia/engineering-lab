import fs from 'node:fs';
import { runAllTests } from './test-cases.js';

const datasetFiles = [
  './data/sample-data-ru.json',
  './data/sample-data-en.json',
  './data/travel-ru.json',
  './data/travel-en.json',
  './data/nvo.json'
];

const loadedDatasets = datasetFiles
  .filter(path => fs.existsSync(path))
  .map(path => ({
    name: path.replace('./', ''),
    data: JSON.parse(fs.readFileSync(path, 'utf-8'))
  }));

const report = runAllTests(loadedDatasets);

report.results.forEach(r => {
  if (r.passed) {
    console.log('✓ PASS:', r.name);
  } else {
    console.error('✕ FAIL:', r.name, '->', r.error);
  }
});

console.log('\nTotal:', report.passed + report.failed, '| Passed:', report.passed, '| Failed:', report.failed);

if (report.failed > 0) {
  process.exit(1);
}
