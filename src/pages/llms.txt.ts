import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/text';

export const GET: APIRoute = ({ site }) => new Response(llmsTxt(site!.href));
