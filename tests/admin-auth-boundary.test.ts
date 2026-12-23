import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import ts from 'typescript';

import { config } from '../proxy';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

function sourceFiles(directory: string): string[] {
  return readdirSync(join(process.cwd(), directory), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const matches = (path: string) =>
  unstable_doesMiddlewareMatch({ config, nextConfig: {}, url: `https://www.example.test${path}` });

test('the proxy covers every admin path, including ones that look like static files', () => {
  for (const path of [
    '/admin', '/admin/messages', '/admin/projects/1',
    '/admin/projects/1.png', '/admin/posts/1.json', '/admin/x.txt', '/admin/a/b.svg',
  ]) {
    assert.equal(matches(path), true, path);
  }
  for (const path of ['/logos/react_icon.svg', '/projects/sismo-smart/device-hero.webp', '/robots.txt']) {
    assert.equal(matches(path), false, path);
  }
});

test('every admin page read verifies the session before touching data', () => {
  const file = ts.createSourceFile('data.ts', read('lib/admin/data.ts'), ts.ScriptTarget.Latest, true);
  const reads = file.statements.filter(ts.isFunctionDeclaration);
  assert.ok(reads.length >= 8, 'expected the guarded admin reads to be declared here');
  for (const declaration of reads) {
    assert.equal(
      declaration.body?.statements[0]?.getText(file),
      'await requireAdminSession();',
      declaration.name?.text,
    );
  }

  // Anything else exported from here would skip the check above.
  const otherExports = file.statements.filter(
    (statement) =>
      ts.isExportDeclaration(statement) ||
      ts.isExportAssignment(statement) ||
      ts.isVariableStatement(statement),
  );
  assert.deepEqual(
    otherExports.map((statement) => statement.getText(file)),
    ["export { dbReady } from '@/lib/admin/queries';"],
  );
});

test('unguarded admin queries are only reachable from the key-authenticated agent API', () => {
  const paths = ['app', 'components', 'lib'].flatMap(sourceFiles);
  for (const path of paths.filter((entry) => entry !== 'lib/admin/data.ts')) {
    const source = read(path);
    if (source.includes('@/lib/admin/queries')) {
      assert.ok(path.startsWith('app/api/agent/'), `${path} must use @/lib/admin/data`);
    }
    if (path.startsWith('app/api/')) {
      assert.ok(!source.includes('@/lib/admin/data'), `${path} has no admin session to verify`);
    }
    if (path.startsWith('app/admin/') && source.includes("'@/lib/db'")) {
      assert.match(source, /await requireAuth\(\)/, path);
    }
  }
});
