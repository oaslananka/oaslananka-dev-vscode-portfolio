import type { Metadata } from 'next';
import Link from 'next/link';

import JsonLd from '@/components/JsonLd';
import {
  AI_AUTOMATION_DESCRIPTION,
  AI_AUTOMATION_PRACTICES,
  resolveAiAutomationEvidence,
} from '@/lib/ai-automation-content';
import { getProfile, getProjects, getPublishedPosts } from '@/lib/content';
import { PERSON_ID, breadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site-config';
import styles from '@/styles/AiAutomationPage.module.css';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return buildPageMetadata({
    title: `AI Automation & AI Agent Workflows | ${profile.name}`,
    absoluteTitle: true,
    description: AI_AUTOMATION_DESCRIPTION,
    path: '/ai-automation',
    imageAlt: `AI automation and agent workflows by ${profile.name}`,
  });
}

export default async function AiAutomationPage() {
  const [profile, projects, posts] = await Promise.all([
    getProfile(),
    getProjects(),
    getPublishedPosts(),
  ]);
  const evidence = resolveAiAutomationEvidence(projects, posts);
  const canonical = absoluteUrl('/ai-automation');

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'AI automation', path: '/ai-automation' },
      ])} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        url: canonical,
        name: 'AI automation and agent workflows',
        description: AI_AUTOMATION_DESCRIPTION,
        author: { '@id': PERSON_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: evidence.projects.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(`/projects/${item.slug}`),
            name: item.title,
          })),
        },
      }} />

      <div className={styles.container}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>Engineering practice · AI agents · MCP</p>
          <h1>AI automation and AI agent workflows</h1>
          <p className={styles.intro}>{AI_AUTOMATION_DESCRIPTION}</p>
          <p className={styles.byline}>
            By <Link href="/about">{profile.name} (oaslananka)</Link>.
            Real engineering projects, not a claim of autonomous engineering approval.
          </p>
          <Link className={styles.action} href="/contact">
            Discuss an AI automation project
          </Link>
        </header>

        <section className={styles.section} aria-labelledby="approach-title">
          <p className={styles.eyebrow}>Method</p>
          <h2 id="approach-title">How the automation is designed</h2>
          <div className={styles.grid}>
            {AI_AUTOMATION_PRACTICES.map((item, index) => (
              <article className={styles.card} key={item.title}>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {evidence.projects.length > 0 && (
          <section className={styles.section} aria-labelledby="case-studies-title">
            <p className={styles.eyebrow}>Source-backed work</p>
            <h2 id="case-studies-title">AI automation case studies</h2>
            <ul className={styles.links}>
              {evidence.projects.map((item) => (
                <li key={item.slug}>
                  <Link href={`/projects/${item.slug}`}>{item.title}</Link>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {evidence.articles.length > 0 && (
          <section className={styles.section} aria-labelledby="writing-title">
            <p className={styles.eyebrow}>Further reading</p>
            <h2 id="writing-title">Technical notes on safe agent workflows</h2>
            <ul className={styles.links}>
              {evidence.articles.map((item) => (
                <li key={item.slug}>
                  <Link href={`/articles/${item.slug}`}>{item.title}</Link>
                  <p>{item.excerpt}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={styles.section} aria-labelledby="limits-title">
          <p className={styles.eyebrow}>Trust boundary</p>
          <h2 id="limits-title">What AI agents do not replace</h2>
          <p className={styles.intro}>
            Agent-generated commands and design changes require domain-specific
            validation. Electrical rule checks, manufacturing review, security
            policies and qualified human sign-off remain separate controls.
            Results are reported with their limitations rather than presented
            as guaranteed outcomes.
          </p>
          <p><Link href="/projects">Browse all engineering projects</Link></p>
        </section>
      </div>
    </div>
  );
}
