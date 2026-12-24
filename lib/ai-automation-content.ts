import type { Post, Project } from './db/schema';

export const AI_AUTOMATION_DESCRIPTION =
  'MCP servers and AI agent workflows by Osman Aslan (oaslananka): KiCad and EasyEDA integrations, bounded engineering tool calls, validation gates and reviewable implementation evidence.';

export const AI_AUTOMATION_PRACTICES = [
  {
    title: 'Agent-to-tool integration',
    description:
      'Model Context Protocol (MCP) connects AI agents to explicitly scoped engineering capabilities. Tools expose real operations and their preconditions instead of silently making unverified changes.',
  },
  {
    title: 'Workflow orchestration',
    description:
      'Break down multi-step work into observable tasks with bounded permissions, timeouts, approvals and recoverable failures. A generated plan or command is not treated as proof of execution.',
  },
  {
    title: 'Verification before release',
    description:
      'Keep software tests, source inspection, native ERC/DRC checks, deployment gates and human engineering judgment separate. Explain what has been tested and what still needs validation.',
  },
] as const;

const PROJECT_SLUGS = [
  'kicad-mcp-pro',
  'easyeda-mcp-pro',
  'boardreadyops',
  'zaptrace',
  'kicad-studio-kit',
] as const;

const ARTICLE_SLUGS = [
  'safe-ai-assisted-kicad-workflows',
  'ai-ready-mcp-server-for-kicad',
] as const;

export function resolveAiAutomationEvidence(
  projects: readonly Project[],
  posts: readonly Post[],
): { projects: Project[]; articles: Post[] } {
  return {
    projects: PROJECT_SLUGS.flatMap((slug) => {
      const project = projects.find((item) => item.slug === slug && item.published);
      return project ? [project] : [];
    }),
    articles: ARTICLE_SLUGS.flatMap((slug) => {
      const post = posts.find((item) => item.slug === slug && item.published);
      return post ? [post] : [];
    }),
  };
}
