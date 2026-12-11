import assert from 'node:assert/strict';
import test from 'node:test';
import { explorerReducer, initialExplorerState, visibleProjectIds } from '../src/state/explorer.ts';

test('filtering always keeps a visible project selected', () => {
  let state = explorerReducer(initialExplorerState, { type: 'filter', filter: 'ml' });
  assert.equal(state.projectId, 'weather');
  assert.deepEqual(visibleProjectIds('ml'), ['weather']);
  state = explorerReducer(state, { type: 'filter', filter: 'cloud' });
  assert.ok(visibleProjectIds(state.filter).includes(state.projectId));
  assert.equal(visibleProjectIds('all').length, 6);
});
test('stack selection is remembered independently for every project', () => {
  let state = explorerReducer(initialExplorerState, { type: 'select-tool', index: 3 });
  state = explorerReducer(state, { type: 'select-project', id: 'weather' });
  state = explorerReducer(state, { type: 'select-tool', index: 1 });
  assert.equal(state.selectedTools.outreach, 3);
  assert.equal(state.selectedTools.weather, 1);
});
test('cross-links restore all projects and select their exact destination', () => {
  const filtered = explorerReducer(initialExplorerState, { type: 'filter', filter: 'ml' });
  const selected = explorerReducer(filtered, { type: 'select-project', id: 'symptom', resetFilter: true });
  assert.equal(selected.filter, 'all');
  assert.equal(selected.projectId, 'symptom');
});
test('tool indexes and forecast hours are clamped to valid integer values', () => {
  const oversized = explorerReducer(initialExplorerState, { type: 'select-tool', index: 999 });
  assert.equal(oversized.selectedTools.outreach, 7);
  assert.equal(explorerReducer(initialExplorerState, { type: 'select-tool', index: NaN }).selectedTools.outreach, 0);
  assert.equal(explorerReducer(initialExplorerState, { type: 'forecast', hour: 999 }).hour, 24);
  assert.equal(explorerReducer(initialExplorerState, { type: 'forecast', hour: -2 }).hour, 1);
  assert.equal(explorerReducer(initialExplorerState, { type: 'forecast', hour: NaN }).hour, 1);
});
