import { expect, test } from '@playwright/test';

/** A visitor without a session must never reach an admin page, whatever the URL looks like. */
for (const path of [
  '/admin/projects/1',
  '/admin/projects/1.png',
  '/admin/posts/1.json',
  '/admin/projects/1.webp',
]) {
  test(`anonymous request for ${path} is sent to the login form`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain('/admin/login');
  });
}
