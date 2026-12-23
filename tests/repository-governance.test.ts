import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Renovate owns routine npm, GitHub Actions, and security updates', () => {
  const config = JSON.parse(read('renovate.json')) as {
    extends: string[];
    minimumReleaseAge: string;
    automerge: boolean;
    platformAutomerge: boolean;
    vulnerabilityAlerts: { enabled: boolean };
    packageRules: Array<{ matchDepNames?: string[]; matchUpdateTypes?: string[]; enabled?: boolean; minimumReleaseAge?: string }>;
  };
  assert.equal(existsSync(new URL('../.github/dependabot.yml', import.meta.url)), false);
  assert.ok(config.extends.includes('group:allNonMajor'));
  assert.equal(config.minimumReleaseAge, '7 days');
  assert.equal(config.vulnerabilityAlerts.enabled, true);
  const major = config.packageRules.find(rule => rule.matchUpdateTypes?.join() === 'major' && !rule.matchDepNames);
  assert.equal(major?.minimumReleaseAge, '14 days');
  // Keep Node type definitions aligned with the pinned Node 22 runtime.
  const runtime = config.packageRules.find(rule => rule.matchDepNames?.includes('@types/node'));
  assert.equal(runtime?.enabled, false);
  assert.deepEqual(runtime?.matchUpdateTypes, ['major']);
});

test('dependency updates need no repository credential', () => {
  assert.equal(
    existsSync(new URL('../.github/workflows/renovate.yml', import.meta.url)),
    false,
  );
  for (const content of [
    read('README.md'),
    read('CONTRIBUTING.md'),
    read('docs/operations/dependency-and-static-analysis.md'),
  ]) {
    assert.match(content, /Renovate/);
    assert.doesNotMatch(content, /RENOVATE_TOKEN/);
  }
});

test('Renovate never proposes Drizzle snapshot builds', () => {
  const config = JSON.parse(read('renovate.json')) as {
    packageRules: Array<{ matchPackageNames?: string[]; allowedVersions?: string }>;
  };
  const rule = config.packageRules.find((entry) => entry.matchPackageNames?.includes('drizzle-orm'));
  assert.deepEqual(rule?.matchPackageNames, ['drizzle-orm', 'drizzle-kit']);
  // Keep the pattern below identical to the one in renovate.json.
  const excluded = /-[0-9a-f]{7,}$/;
  assert.equal(rule?.allowedVersions, `!/${excluded.source}/`);
  assert.ok(excluded.test('1.0.0-rc.5-ab785fc'));
  for (const release of ['1.0.0-rc.5', '1.0.0-rc.6', '1.0.0']) {
    assert.ok(!excluded.test(release), release);
  }
});

test('green dependency PRs merge through GitHub auto-merge, not a merge bot', () => {
  const config = JSON.parse(read('renovate.json')) as { automerge: boolean; platformAutomerge: boolean; automergeType: string };
  assert.equal(config.automerge, true);
  assert.equal(config.platformAutomerge, true);
  assert.equal(config.automergeType, 'pr');
  assert.equal(existsSync(new URL('../.mergify.yml', import.meta.url)), false);
});

test('Sonar source scope excludes CI metadata and binary assets', () => {
  const properties = read('sonar-project.properties');
  assert.match(properties, /sonar\.exclusions=.*\.github\/\*\*/);
  assert.match(properties, /sonar\.exclusions=.*\*\*\/\*\.png/);
  assert.match(properties, /sonar\.exclusions=.*\*\*\/\*\.webp/);
  assert.match(properties, /sonar\.exclusions=.*\*\*\/\*\.mp4/);
  assert.match(properties, /sonar\.exclusions=.*\*\*\/\*\.ico/);
});

test('Sonar is advisory and never runs automatically for pushes or pull requests', () => {
  const workflow = read('.github/workflows/sonarcloud.yml');
  assert.doesNotMatch(workflow, /^  push:/m);
  assert.doesNotMatch(workflow, /^  pull_request:/m);
  assert.match(workflow, /^  workflow_dispatch:/m);
  assert.match(workflow, /^  schedule:/m);
  assert.match(workflow, /continue-on-error: true/);
});

test('free required quality checks are documented without Sonar dependency', () => {
  const readme = read('README.md');
  const runbook = read('docs/operations/quality-gate.md');
  for (const content of [readme, runbook]) {
    assert.match(content, /CodeQL/);
    assert.match(content, /Semgrep/);
    assert.match(content, /OSV Scanner/);
    assert.match(content, /sbom/);
    assert.match(content, /production-audit/);
    assert.match(content, /pre-commit/);
    assert.match(content, /visual-regression/);
    assert.match(content, /restore-drill/);
  }
  assert.match(runbook, /SonarQube Cloud is advisory/);
  assert.match(runbook, /not a required status check/);
});

test('repository exposes one-command deterministic local verification', () => {
  const pkg = JSON.parse(read('package.json')) as { scripts?: Record<string, string> };
  assert.equal(pkg.scripts?.verify, 'npm run typecheck && npm run lint && npm run test && npm run test:agent-evals');
  for (const content of [read('README.md'), read('AGENTS.md'), read('docs/operations/quality-gate.md')]) {
    assert.match(content, /npm run verify/);
  }
});

test('Doppler documentation never relies on an implicit directory-scoped config', () => {
  for (const [path, content] of [['README.md', read('README.md')], ['AGENTS.md', read('AGENTS.md')]] as const) {
    assert.doesNotMatch(content, /doppler run -- npm run/, `${path} must select a Doppler config explicitly`);
  }
  const safetyText = `${read('README.md')}\n${read('AGENTS.md')}`;
  assert.match(safetyText, /local[^\n]*must not use production services/i);
});

test('fresh-clone bootstrap installs the pinned Node version before use', () => {
  for (const [path, content] of [['README.md', read('README.md')], ['AGENTS.md', read('AGENTS.md')]] as const) {
    assert.match(content, /nvm install/, `${path} must handle a missing pinned Node version`);
  }
});

test('CI uses the exact pinned Node toolchain and enforces critical-module coverage thresholds', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.doesNotMatch(ci, /node-version: 22\s*$/m);
  assert.match(ci, /node-version-file: \.node-version/);
  assert.match(ci, /npm run test:coverage/);
  assert.match(ci, /npm run test:agent-evals/);
  const pkg = JSON.parse(read('package.json')) as { scripts?: Record<string, string> };
  const coverage = pkg.scripts?.['test:coverage'] ?? '';
  assert.match(coverage, /--check-coverage/);
  assert.match(coverage, /--lines=95/);
  assert.match(coverage, /--branches=80/);
  assert.match(coverage, /--functions=95/);
  assert.match(coverage, /--statements=95/);
});

test('security workflow publishes a CycloneDX SBOM and isolates main-only attestation privileges', () => {
  const workflow = read('.github/workflows/security.yml');
  const pkg = JSON.parse(read('package.json')) as { scripts?: Record<string, string> };
  assert.match(pkg.scripts?.sbom ?? '', /npm sbom --sbom-format cyclonedx/);
  assert.match(workflow, /^  sbom:/m);
  assert.match(workflow, /npm run sbom/);
  assert.match(workflow, /sbom\.cdx\.json/);
  assert.match(workflow, /actions\/upload-artifact@/);
  const sbomStart = workflow.indexOf('  sbom:\n');
  const attestStart = workflow.indexOf('  sbom-attestation:\n');
  const preCommitStart = workflow.indexOf('  pre-commit:\n');
  assert.ok(sbomStart >= 0 && attestStart > sbomStart && preCommitStart > attestStart);
  const sbomJob = workflow.slice(sbomStart, attestStart);
  assert.doesNotMatch(sbomJob, /id-token: write/);
  assert.doesNotMatch(sbomJob, /attestations: write/);
  assert.doesNotMatch(sbomJob, /artifact-metadata: write/);
  assert.doesNotMatch(sbomJob, /actions\/attest@/);
  const attestJob = workflow.slice(attestStart, preCommitStart);
  assert.match(attestJob, /needs: sbom/);
  assert.match(attestJob, /github\.event_name == 'push'/);
  assert.match(attestJob, /actions\/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8\.0\.2/);
  assert.match(attestJob, /actions\/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4\.2\.2/);
  assert.match(attestJob, /id-token: write/);
  assert.match(attestJob, /attestations: write/);
  assert.match(attestJob, /artifact-metadata: write/);
  assert.match(attestJob, /subject-path: sbom\.cdx\.json/);
});

test('repository governance and operations system-of-record files are present and linked', () => {
  for (const path of ['CONTRIBUTING.md','SUPPORT.md','.github/CODEOWNERS','docs/operations/threat-model.md','docs/operations/service-level-objectives.md','docs/decisions/0001-single-nextjs-application.md','docs/operations/release-process.md','evals/agent-tasks.json']) {
    assert.doesNotThrow(() => read(path), `${path} must exist`);
  }
  const readme = read('README.md');
  assert.match(readme, /CONTRIBUTING\.md/);
  assert.match(readme, /threat-model\.md/);
  assert.match(readme, /service-level-objectives\.md/);
  const pkg = JSON.parse(read('package.json')) as { scripts?: Record<string, string> };
  assert.equal(pkg.scripts?.['test:agent-evals'], 'node scripts/validate-agent-evals.mjs');
});

test('package and lockfile versions stay synchronized for release provenance', () => {
  const pkg = JSON.parse(read('package.json')) as { version: string };
  const lock = JSON.parse(read('package-lock.json')) as { version: string; packages?: Record<string, { version?: string }> };
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages?.['']?.version, pkg.version);
  assert.match(read('CHANGELOG.md'), /^## \[Unreleased\]/m);
  assert.match(read('docs/operations/release-process.md'), /annotated `v<version>` tag/);
});
