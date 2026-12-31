import {defineMiddleware} from 'astro:middleware';
import {isLiveHost} from './lib/site-host';

export const onRequest = defineMiddleware(async (context, next) => {
  const result = await next();
  if (isLiveHost(context.url.hostname)) return result;
  const headers = new Headers(result.headers);
  headers.set('X-Robots-Tag','noindex, nofollow');
  return new Response(result.body, {
    status: result.status, statusText: result.statusText, headers
  });
});
