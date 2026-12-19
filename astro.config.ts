import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';

import astrowind from './vendor/integration';
import {
  captacaoMeioRehypePlugin,
  readingTimeRemarkPlugin,
  responsiveTablesRehypePlugin,
} from './src/utils/frontmatter';

const copySitemapToBlog = () => ({
  name: 'copy-sitemap-to-blog',
  hooks: {
    'astro:build:done': async ({ dir }: { dir: URL }) => {
      const targetDir = fileURLToPath(dir);
      const blogSubDir = path.join(targetDir, 'blog');

      if (!fs.existsSync(blogSubDir)) {
        fs.mkdirSync(blogSubDir, { recursive: true });
      }

      const sitemap0 = path.join(targetDir, 'sitemap-0.xml');
      const sitemapIndex = path.join(targetDir, 'sitemap-index.xml');
      const rssFile = path.join(targetDir, 'rss.xml');

      // Copia o sitemap real para dentro da pasta /blog/
      if (fs.existsSync(sitemap0)) {
        fs.copyFileSync(sitemap0, path.join(blogSubDir, 'sitemap.xml'));
        fs.copyFileSync(sitemap0, path.join(blogSubDir, 'sitemap-0.xml'));
      }

      // Copia e ajusta o sitemap-index caso seja chamado
      if (fs.existsSync(sitemapIndex)) {
        let indexXml = fs.readFileSync(sitemapIndex, 'utf-8');
        indexXml = indexXml.replace('https://saber.imb.br/sitemap-0.xml', 'https://saber.imb.br/blog/sitemap-0.xml');
        fs.writeFileSync(path.join(blogSubDir, 'sitemap-index.xml'), indexXml, 'utf-8');
      }

      // Copia também o RSS para /blog/rss.xml
      if (fs.existsSync(rssFile)) {
        fs.copyFileSync(rssFile, path.join(blogSubDir, 'rss.xml'));
      }
    },
  },
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Data real de cada artigo, lida do frontmatter, para o lastmod do sitemap.
// Sem isso o sitemap não dizia ao Google quando nada foi publicado.
const datasDosPosts = new Map<string, string>();
for (const arquivo of fs.readdirSync(path.resolve(__dirname, './src/data/post'))) {
  if (!arquivo.endsWith('.md') && !arquivo.endsWith('.mdx')) continue;
  const texto = fs.readFileSync(path.resolve(__dirname, './src/data/post', arquivo), 'utf-8');
  const data = texto.match(/^publishDate:\s*"?([0-9]{4}-[0-9]{2}-[0-9]{2})/m)?.[1];
  if (data) datasDosPosts.set(arquivo.replace(/\.mdx?$/, ''), data);
}

const hasExternalScripts = false;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

export default defineConfig({
  output: 'static',

  // Sem pré-baixar tudo que aparece na tela: junto do roteador removido,
  // era parte do clique que morria em link para fora do blog.
  prefetch: false,

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],

  integrations: [
    sitemap({
      filter: (page) => page.startsWith('https://saber.imb.br/blog'),
      serialize: (item) => {
        const slug = new URL(item.url).pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
        const data = datasDosPosts.get(slug);
        return data ? { ...item, lastmod: new Date(`${data}T00:00:00Z`).toISOString() } : item;
      },
    }),
    mdx(),
    icon({
      iconDir: 'src/assets/icons',
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),

    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push'] },
      })
    ),

    compress({
      CSS: { csso: false, lightningcss: { minify: true } },
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),

    copySitemapToBlog(),
  ],

  image: {
    domains: ['cdn.pixabay.com', 'images.unsplash.com'],
    responsiveStyles: true,
  },

  // O Astro guarda o markdown ja gerado entre builds e mudar so o
  // arquivo de um plugin nao limpa esse guardado: em 2026-12-19 o
  // cartao intermediario novo (PR 11) nao apareceu nos artigos
  // antigos, que continuaram com o HTML e ate o texto velhos.
  // Por isso o build roda com --force (package.json). Nao tire.
  markdown: {
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [responsiveTablesRehypePlugin, captacaoMeioRehypePlugin],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
