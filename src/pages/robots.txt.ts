import type {APIRoute} from 'astro';
import {isLiveHost} from '../lib/site-host';
export const GET: APIRoute = ({url}) => {
  // Preview routes may be crawled to discover their noindex headers; never list a preview sitemap.
  const body='User-agent: *\nDisallow: /admin\nDisallow: /api/\n'+
    (isLiveHost(url.hostname)?'Sitemap: https://www.pondokku.or.id/sitemap.xml\n':'');
  return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public,max-age=300'}});
};
