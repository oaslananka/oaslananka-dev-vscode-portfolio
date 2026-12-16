import type { Metadata } from 'next';

import McpProductPage from '@/components/McpProductPage';
import { MCP_PRODUCT_PAGES } from '@/lib/mcp-products-content';
import { buildPageMetadata } from '@/lib/seo';

const path = '/mcp/privacy';
const { title, description } = MCP_PRODUCT_PAGES[path];

export const metadata: Metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return <McpProductPage path={path} />;
}
