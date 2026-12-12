import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { projects, sampleForecast } from '../src/data/projects.ts';
import { caseNotes, projectDecisions, signalStudies } from '../src/data/case-notes.ts';
import { projectIds, isProjectId } from '../src/data/types.ts';
import { assetUrl, projectUrl } from '../src/lib/urls.ts';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/portfolio-baseline.json', import.meta.url), 'utf8'));
const presentation = JSON.parse(readFileSync(new URL('./fixtures/release-presentation.json', import.meta.url), 'utf8'));
test('all project facts, technical explanations and sources survive the migration', () => {
  assert.deepEqual(projects, {
    ...fixture.projects,
    outreach: { ...fixture.projects.outreach, preview: presentation.outreachPreview },
  });
  assert.deepEqual(caseNotes, fixture.caseNotes);
  assert.deepEqual(projectDecisions, fixture.projectDecisions);
  assert.deepEqual(signalStudies, fixture.signalStudies);
  assert.deepEqual(sampleForecast, fixture.sampleForecast);
});
test('each technology references valid stages and each project has notes and sources', () => {
  for (const id of projectIds) {
    const project = projects[id];
    assert.equal(project.stack.length, project.stages.length);
    assert.equal(project.flow.length, 4);
    project.stages.flat().forEach((stage) => assert.ok(stage >= 0 && stage <= 3));
    assert.equal(caseNotes[id].length, 3);
    assert.ok(project.links.some(([, , kind]) => kind === 'github'));
  }
});
test('all original assets and CVs retain their exact bytes', () => {
  for (const [file, hash] of Object.entries(fixture.assets)) {
    const bytes = readFileSync(new URL('../' + file, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, file);
  }
});
test('public asset and project addresses retain the existing Pages base', () => {
  assert.equal(assetUrl('YahyaMenkari-CV-2026-ATS.pdf'), '/yahya-portfolio/assets/YahyaMenkari-CV-2026-ATS.pdf');
  assert.equal(assetUrl('YahyaMenkari-CV-2026.pdf'), '/yahya-portfolio/assets/YahyaMenkari-CV-2026.pdf');
  for (const id of projectIds) assert.equal(projectUrl(id), `/yahya-portfolio/?project=${id}#projects`);
});
test('the owner-supplied diagrams retain their exact PNG bytes and dimensions', () => {
  for (const image of presentation.diagrams) {
    const bytes = readFileSync(new URL('../' + image.file, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256);
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), image.width);
    assert.equal(bytes.readUInt32BE(20), image.height);
  }
});

test('query parameters cannot select unknown or inherited object keys', () => {
  for (const value of [null, undefined, '', '__proto__', 'constructor', 'missing']) assert.equal(isProjectId(value), false);
  for (const value of projectIds) assert.equal(isProjectId(value), true);
});
