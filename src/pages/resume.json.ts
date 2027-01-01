import type { APIRoute } from 'astro';
import { resumeJson } from '../lib/text';

export const GET: APIRoute = ({ site }) => new Response(JSON.stringify(resumeJson(site!.href), null, 2));
