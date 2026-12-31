import {defineMiddleware} from 'astro:middleware';
import {isLiveHost} from './lib/site-host';

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.url.hostname.toLowerCase()==='pondokku.or.id') {
    const canonical = new URL('https://www.pondokku.or.id');
    canonical.pathname=context.url.pathname; canonical.search=context.url.search;
    // Build from pathname/search on the fixed origin, not from forwarded headers.
    return context.redirect(canonical.href,308);
  }
  const result = await next();
  if (isLiveHost(context.url.hostname)) return result;
  const headers = new Headers(result.headers);
  headers.set('X-Robots-Tag','noindex, nofollow');
  return new Response(result.body, {
    status: result.status, statusText: result.statusText, headers
  });
});
