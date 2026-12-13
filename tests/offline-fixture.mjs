// Optional local-only UI fixture for a prebuilt dist/. No server or external data.
export async function mountOffline(context) {
  if (process.env.CINEMA_TEST_URL !== 'https://offline.test/') return;
  const { resolve, sep } = await import('node:path');
  const { realpath } = await import('node:fs/promises');
  const root = await realpath(resolve('dist'));
  await context.route('**/*', async route => {
    try {
      const address = new URL(route.request().url());
      if (address.origin !== 'https://offline.test') return route.abort();
      const file = await realpath(resolve(root, '.' + (address.pathname === '/' ? '/index.html' : decodeURIComponent(address.pathname))));
      if (!file.startsWith(root + sep)) return route.abort();
      return route.fulfill({ path: file });
    } catch { return route.fulfill({ status: 404, body: 'Not found' }); }
  });
}
