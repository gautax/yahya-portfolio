import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseDocument } from 'yaml';
import { BASE_PATH, PUBLIC_URL } from '../src/config.ts';

interface Step {
  name: string;
  uses?: string;
  run?: string;
  if?: string;
  id?: string;
  with?: Record<string, unknown>;
}

interface Job {
  name: string;
  'runs-on': string;
  'timeout-minutes': number;
  permissions: Record<string, string>;
  steps: Step[];
  needs?: string;
  if?: string;
  concurrency?: Record<string, unknown>;
  environment?: Record<string, unknown>;
}

const document = parseDocument(
  readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8'),
  { version: '1.2', uniqueKeys: true },
);
const workflow = document.toJS() as {
  on: Record<string, { inputs: Record<string, unknown> }>;
  permissions: Record<string, string>;
  jobs: Record<string, Job>;
};
const build = workflow.jobs.build!;
const deploy = workflow.jobs.deploy!;
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const pins = {
  'actions/checkout': '3d3c42e5aac5ba805825da76410c181273ba90b1',
  'actions/setup-node': '949feb2413d6458794dcd2491c4babbbce0c15c1',
  'actions/configure-pages': '45bfe0192ca1faeb007ade9deae92b16b8254a0d',
  'actions/upload-pages-artifact': 'fc324d3547104276b827a68afc52ff2a11cc49c9',
  'actions/deploy-pages': '368f82528645a54fb793d4d04e342629a3f51346',
} as const;
const action = (name: keyof typeof pins) => `${name}@${pins[name]}`;
const approvalGuard = "${{ github.event_name == 'workflow_dispatch' && inputs.confirm_publish == true && github.repository == 'gautax/yahya-portfolio' }}";

function assertApprovalGuard(value: unknown) {
  assert.equal(typeof value, 'string');
  // An exact conjunction rejects missing checks, OR bypasses and truthy strings.
  assert.equal((value as string).replace(/\s+/g, ' ').trim(), approvalGuard);
}

function assertKeys(value: object, expected: string[]) {
  assert.deepEqual(Object.keys(value).sort(), [...expected].sort());
}

test('Pages YAML is valid and has only a manual, false-by-default approval input', () => {
  assert.deepEqual(document.errors, []);
  assert.deepEqual(document.warnings, []);
  assertKeys(workflow, ['name', 'on', 'permissions', 'jobs']);
  assertKeys(workflow.on, ['workflow_dispatch']);
  assertKeys(workflow.on.workflow_dispatch!, ['inputs']);
  const inputs = workflow.on.workflow_dispatch!.inputs;
  assertKeys(inputs, ['confirm_publish']);
  const input = inputs.confirm_publish as Record<string, unknown>;
  assertKeys(input, ['description', 'type', 'required', 'default']);
  assert.equal(input.type, 'boolean');
  assert.equal(input.required, true);
  assert.equal(input.default, false);
});

test('permissions are empty by default, read-only for build, and privileged only for deploy', () => {
  assertKeys(workflow.jobs, ['build', 'deploy']);
  assert.deepEqual(workflow.permissions, {});
  assert.deepEqual(build.permissions, { contents: 'read' });
  assert.deepEqual(deploy.permissions, { pages: 'write', 'id-token': 'write' });
  assertKeys(build, ['name', 'runs-on', 'timeout-minutes', 'permissions', 'steps']);
  assertKeys(deploy, ['name', 'needs', 'if', 'runs-on', 'timeout-minutes', 'permissions', 'concurrency', 'environment', 'steps']);
});

test('every action is an approved official action at its reviewed full SHA', () => {
  const used: string[] = [];
  for (const job of Object.values(workflow.jobs)) {
    for (const step of job.steps) {
      if (step.uses === undefined) continue;
      assert.match(step.uses, /^actions\/[a-z-]+@[a-f0-9]{40}$/);
      assert.ok(Object.entries(pins).some(([name, sha]) => step.uses === `${name}@${sha}`), step.uses);
      used.push(step.uses);
    }
  }
  assert.deepEqual(used.sort(), Object.keys(pins).map((name) => action(name as keyof typeof pins)).sort());
});

test('build checks and verifies dist in order with Node 24 and no lifecycle scripts', () => {
  assert.equal(build['runs-on'], 'ubuntu-latest');
  assert.deepEqual(build.steps.map(({ name: _name, ...step }) => step), [
    { uses: action('actions/checkout'), with: { 'persist-credentials': false } },
    { uses: action('actions/setup-node'), with: { 'node-version': '24', cache: 'npm' } },
    { run: 'npm ci --ignore-scripts' },
    { run: 'npm run check' },
    { run: 'npm run build' },
    { run: 'npm run verify:dist' },
    {
      if: approvalGuard,
      uses: action('actions/upload-pages-artifact'),
      with: { name: 'github-pages', path: './dist', 'retention-days': 1 },
    },
  ]);
});

test('artifact upload and deployment fail closed without manual approval in the original repository', () => {
  const upload = build.steps.find((step) => step.uses === action('actions/upload-pages-artifact'));
  assert.ok(upload);
  assertApprovalGuard(upload.if);
  assertApprovalGuard(deploy.if);
  assert.equal(deploy.needs, 'build');
  assert.deepEqual(deploy.environment, {
    name: 'github-pages',
    url: '${{ steps.deployment.outputs.page_url }}',
  });
  assert.deepEqual(deploy.concurrency, { group: 'github-pages', 'cancel-in-progress': false });
});

test('configuration runs only inside approved deploy, without automatic Pages enablement', () => {
  assert.equal(deploy['runs-on'], 'ubuntu-latest');
  assert.deepEqual(deploy.steps.map(({ name: _name, ...step }) => step), [
    { uses: action('actions/configure-pages'), with: { enablement: 'false' } },
    { id: 'deployment', uses: action('actions/deploy-pages'), with: { artifact_name: 'github-pages' } },
  ]);
});

test('approval policy rejects missing, automatic, fork, and bypass guards', () => {
  for (const unsafe of [
    undefined,
    true,
    "${{ inputs.confirm_publish }}",
    approvalGuard.replace("github.event_name == 'workflow_dispatch' && ", ''),
    approvalGuard.replace('inputs.confirm_publish == true && ', ''),
    approvalGuard.replace(" && github.repository == 'gautax/yahya-portfolio'", ''),
    approvalGuard.replace("'gautax/yahya-portfolio'", "'fork/yahya-portfolio'"),
    approvalGuard.replace('== true', "== 'true'"),
    approvalGuard.replace('&&', '||'),
    approvalGuard.replace(' }}', ' || always() }}'),
  ]) {
    assert.throws(() => assertApprovalGuard(unsafe), `Unsafe guard accepted: ${String(unsafe)}`);
  }
});

test('base path, canonical public URL and repository identity remain unchanged', () => {
  assert.equal(BASE_PATH, '/yahya-portfolio/');
  assert.equal(PUBLIC_URL, 'https://gautax.github.io/yahya-portfolio/');
  const url = new URL(PUBLIC_URL);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, 'gautax.github.io');
  assert.equal(url.pathname, BASE_PATH);
  assert.equal(url.search, '');
  assert.equal(url.hash, '');
  assert.equal(`${url.hostname.split('.')[0]}/${url.pathname.split('/')[1]}`, 'gautax/yahya-portfolio');
});

test('migration remains a static frontend with pinned tools and no backend dependencies', () => {
  assert.equal(pkg.name, 'yahya-portfolio');
  assert.equal(pkg.private, true);
  assert.deepEqual(pkg.dependencies, { 'matter-js': '0.20.0', motion: '15.0.2', react: '19.3.1', 'react-dom': '19.3.1', three: '0.187.0' });
  assert.deepEqual(pkg.optionalDependencies ?? {}, {});
  assert.equal(pkg.devDependencies.vite, '8.4.2');
  assert.equal(pkg.devDependencies.typescript, '7.0.2');
  assert.equal(pkg.devDependencies.yaml, '2.9.1');
  for (const script of ['check', 'build', 'verify:dist']) {
    assert.equal(typeof pkg.scripts[script], 'string');
    assert.ok(pkg.scripts[script].trim(), `Missing script: ${script}`);
  }
});
