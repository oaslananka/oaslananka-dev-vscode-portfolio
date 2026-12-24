import assert from 'node:assert/strict';
import test from 'node:test';

import { AI_AUTOMATION_PRACTICES, resolveAiAutomationEvidence } from '../lib/ai-automation-content';
import { buildCanonicalPageMarkdown } from '../lib/page-markdown';
import { advertisedMarkdownPath, canonicalPathFromMarkdownPath } from '../lib/public-markdown-path';

test('AI automation canonical route has a valid Markdown mirror', () => {
  assert.equal(advertisedMarkdownPath('/ai-automation'), '/ai-automation.md');
  assert.equal(canonicalPathFromMarkdownPath('/ai-automation.md'), '/ai-automation');
  assert.equal(AI_AUTOMATION_PRACTICES.length, 3);
});

test('AI automation links only published evidence', () => {
  const projects = [
    { slug: 'kicad-mcp-pro', published: true, title: 'KiCad', description: 'Validating MCP tool workflows' },
    { slug: 'easyeda-mcp-pro', published: false, title: 'Private', description: 'Not ready' },
    { slug: 'unrelated', published: true, title: 'Other', description: 'Other project' },
  ];
  const articles = [
    { slug: 'safe-ai-assisted-kicad-workflows', published: true, title: 'Safe AI', excerpt: 'Human review' },
    { slug: 'ai-ready-mcp-server-for-kicad', published: false, title: 'Draft', excerpt: 'Not live' },
  ];
  const result = resolveAiAutomationEvidence(projects as never, articles as never);
  assert.deepEqual(result.projects.map((item) => item.slug), ['kicad-mcp-pro']);
  assert.deepEqual(result.articles.map((item) => item.slug), ['safe-ai-assisted-kicad-workflows']);
});

test('AI automation Markdown describes real evidence without offering unsupported claims', () => {
  const updatedAt = new Date('2026-12-01T12:00:00.000Z');
  const document = buildCanonicalPageMarkdown('/ai-automation', {
    profile: {
      name: 'Osman Aslan', role: 'Engineer', tagline: 'Engineering systems', location: 'Türkiye',
      greeting: '', heroDescription: '', availableForWork: true, email: '', avatarUrl: '',
      resumeUrl: '', skills: [], experience: [], education: [], socials: [], writing: [],
      bio: [], id: 1, revision: 1, updatedAt,
    },
    settings: {
      siteTitle: 'Osman Aslan', siteDescription: 'Engineering', keywords: [],
      defaultTheme: 'github-dark', ogHeading: '', id: 1, revision: 1, updatedAt,
    },
    projects: [{
      slug: 'kicad-mcp-pro', title: 'KiCad MCP Pro', description: 'Native ERC/DRC verification',
      published: true, updatedAt,
    }] as never,
    posts: [],
  });
  assert.equal(document?.canonicalPath, '/ai-automation');
  assert.match(document?.body ?? '', /# MCP servers and AI agent workflows/);
  assert.match(document?.body ?? '', /Osman Aslan/);
  assert.match(document?.body ?? '', /Native ERC\/DRC verification/);
  assert.doesNotMatch(document?.body ?? '', /guaranteed rankings|automated engineering approval/i);
});
