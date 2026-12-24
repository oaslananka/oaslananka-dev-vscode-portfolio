import assert from 'node:assert/strict';
import test from 'node:test';

import { defaultPosts, defaultProjects } from '../lib/db/defaults';
import {
  articleSearchCopy,
  listedArticleSearchSlugs,
  listedProjectSearchSlugs,
  projectSearchCopy,
} from '../lib/seo-intent';

test('known project pages expose search-intent titles without dropping the product name', () => {
  const search = projectSearchCopy({
    slug: 'kicad-mcp-pro',
    title: 'KiCad MCP Pro',
    description: 'Fallback description.',
  });

  assert.match(search.title, /KiCad MCP Pro/);
  assert.match(search.title, /MCP Server/);
  assert.match(search.description, /MCP server/);
  assert.ok(search.description.length <= 500);
});

test('unknown content keeps the authored title and description', () => {
  assert.deepEqual(
    projectSearchCopy({
      slug: 'custom-project',
      title: 'Custom Project',
      description: 'Owner-authored summary.',
    }),
    {
      title: 'Custom Project',
      description: 'Owner-authored summary.',
    },
  );
  assert.deepEqual(
    articleSearchCopy({
      slug: 'custom-article',
      title: 'Custom Article',
      excerpt: 'Owner-authored excerpt.',
    }),
    {
      title: 'Custom Article',
      description: 'Owner-authored excerpt.',
    },
  );
});

test('bundled projects and articles keep a search-intent entry', () => {
  for (const project of defaultProjects) {
    assert.ok(
      listedProjectSearchSlugs().includes(project.slug),
      project.slug,
    );
    assert.equal(projectSearchCopy(project).description, project.description);
  }

  for (const post of defaultPosts) {
    assert.ok(listedArticleSearchSlugs().includes(post.slug), post.slug);
    assert.equal(articleSearchCopy(post).description, post.excerpt);
  }
});
