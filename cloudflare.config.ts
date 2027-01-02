import {bindings,defineConfig} from '@cloudflare/config';
export default defineConfig({
 worker:{name:process.env.PONDOKKU_DEPLOY_TARGET==='preview'?'pondokku-astro-preview':'pondokku-astro',compatibilityDate:'2026-12-31',compatibilityFlags:['nodejs_compat'],
 env:{DATABASE_URL:bindings.secret(),NEON_AUTH_BASE_URL:bindings.secret(),NEON_AUTH_JWKS_URL:bindings.secret()}
 }
});
