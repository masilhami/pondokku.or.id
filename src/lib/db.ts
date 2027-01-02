import { neon } from '@neondatabase/serverless';
import { getSecret } from 'astro:env/server';
export function secret(name:string) { return getSecret(name) || (typeof process!=='undefined' ? process.env[name] : undefined); }
export function db() {
 const url=secret('DATABASE_URL');
 if(!url) throw new Error('CMS database is not configured.');
 return neon(url);
}
