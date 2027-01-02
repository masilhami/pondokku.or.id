import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import tailwind from '@tailwindcss/vite';
export default defineConfig({
  site: 'https://www.pondokku.or.id',
  output: 'server',
  adapter: process.env.PONDOk_NODE_TEST === '1' ? node({mode:'standalone'}) : cloudflare({imageService:'passthrough'}),
  session:false,
  integrations:[react()],
  vite:{plugins:[tailwind()]},
  security:{checkOrigin:true}
});
