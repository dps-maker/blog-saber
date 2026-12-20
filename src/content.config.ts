import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const metadataDefinition = () =>
  z
    .object({
      title: z.string().optional(),
      ignoreTitleTemplate: z.boolean().optional(),

      canonical: z.url().optional(),

      robots: z
        .object({
          index: z.boolean().optional(),
          follow: z.boolean().optional(),
        })
        .optional(),

      description: z.string().optional(),

      openGraph: z
        .object({
          url: z.string().optional(),
          siteName: z.string().optional(),
          images: z
            .array(
              z.object({
                url: z.string(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
            )
            .optional(),
          locale: z.string().optional(),
          type: z.string().optional(),
        })
        .optional(),

      twitter: z
        .object({
          handle: z.string().optional(),
          site: z.string().optional(),
          cardType: z.string().optional(),
        })
        .optional(),
    })
    .optional();

const postCollection = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: 'src/data/post' }),
  schema: z.object({
    publishDate: z.date().optional(),
    updateDate: z.date().optional(),
    draft: z.boolean().optional(),

    title: z.string(),
    excerpt: z.string().optional(),
    image: z.string().optional(),
    /** Alternative text for the cover image. Leave empty for decorative stock photos. */
    imageAlt: z.string().optional(),

    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    author: z.string().optional(),

    // Recorte do bloco vivo de imoveis (ImoveisDoTema.astro). O artigo
    // nunca cita imovel no corpo; declara so o tema, e o blog le a lista.
    imoveis: z
      .object({
        titulo: z.string().optional(),
        explicacao: z.string().optional(),
        bairros: z.array(z.string()).optional(),
        secoes: z.array(z.string()).optional(),
        tipos: z.array(z.string()).optional(),
        precoMin: z.number().optional(),
        precoMax: z.number().optional(),
        limite: z.number().optional(),
        categorias: z.array(z.string()).optional(),
        condominioConhecido: z.boolean().optional(),
        whatsapp: z.string().optional(),
        // Bairro sem imovel: secoes do tema mostradas em outros
        // bairros, com aviso claro (ImoveisDoTema.astro).
        temaSecoes: z.array(z.string()).optional(),
      })
      .optional(),

    metadata: metadataDefinition(),
  }),
});

export const collections = {
  post: postCollection,
};
