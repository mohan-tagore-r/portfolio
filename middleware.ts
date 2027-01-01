// Vercel Routing Middleware: `curl <site>` gets a plain-text card, browsers get the page.
import { curlCard } from './src/lib/text.ts';

export const config = { matcher: '/' };

export default function middleware(request: Request): Response | undefined {
  if (!/^curl\//i.test(request.headers.get('user-agent') ?? '')) return undefined;
  return new Response(curlCard(new URL(request.url).origin), {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}
