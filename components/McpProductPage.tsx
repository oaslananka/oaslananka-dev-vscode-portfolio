import Link from 'next/link';

import JsonLd from '@/components/JsonLd';
import MarkdownContent from '@/components/MarkdownContent';
import { MCP_POLICY_DATE, MCP_PRODUCT_PAGES, type McpProductPath } from '@/lib/mcp-products-content';
import { breadcrumbJsonLd } from '@/lib/seo';
import styles from '@/styles/ArticlePage.module.css';

export default function McpProductPage({ path }: { path: McpProductPath }) {
  const page = MCP_PRODUCT_PAGES[path];
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'MCP Products', path: '/mcp' },
    ...(path === '/mcp' ? [] : [{ name: page.title, path }]),
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <article className={styles.container}>
        {path !== '/mcp' && <Link className={styles.back} href="/mcp">MCP Products</Link>}
        <header className={styles.header}>
          <h1 className={styles.title}>{page.title}</h1>
          {path !== '/mcp' && (
            <p>Last updated: <time dateTime={MCP_POLICY_DATE}>December 16, 2026</time></p>
          )}
        </header>
        <div className={styles.prose}><MarkdownContent>{page.body}</MarkdownContent></div>
      </article>
    </div>
  );
}
