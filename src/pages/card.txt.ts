import type { APIRoute } from 'astro';
import { curlCard } from '../lib/text';

// Served to `curl <site>` by the route in vercel.json.
export const GET: APIRoute = ({ site }) => new Response(curlCard(site!.href));
