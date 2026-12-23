import 'server-only';

import * as queries from '@/lib/admin/queries';
import { requireAdminSession } from '@/lib/auth';
import type {
  ContactMessage,
  Post,
  Profile,
  Project,
  SiteSettings,
} from '@/lib/db/schema';

/**
 * Admin page reads. Each one verifies the session itself, so a page stays private
 * even if a request never passed through the proxy.
 */

export { dbReady } from '@/lib/admin/queries';

export async function getAdminProfile(): Promise<Profile | null> {
  await requireAdminSession();
  return queries.getAdminProfile();
}

export async function getAdminSettings(): Promise<SiteSettings | null> {
  await requireAdminSession();
  return queries.getAdminSettings();
}

export async function getAdminProjects(): Promise<Project[]> {
  await requireAdminSession();
  return queries.getAdminProjects();
}

export async function getAdminProject(id: number): Promise<Project | null> {
  await requireAdminSession();
  return queries.getAdminProject(id);
}

export async function getAdminPosts(): Promise<Post[]> {
  await requireAdminSession();
  return queries.getAdminPosts();
}

export async function getAdminPost(id: number): Promise<Post | null> {
  await requireAdminSession();
  return queries.getAdminPost(id);
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  await requireAdminSession();
  return queries.getContactMessages();
}

export async function getUnreadMessageCount(): Promise<number> {
  await requireAdminSession();
  return queries.getUnreadMessageCount();
}
