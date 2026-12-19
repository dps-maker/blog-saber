import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';
import { OFERTAS, detectarIntencao } from './captacao';

export const readingTimeRemarkPlugin: RemarkPlugin = () => {
  return function (tree, file) {
    const textOnPage = toString(tree);
    const readingTime = Math.ceil(getReadingTime(textOnPage).minutes);

    if (typeof file?.data?.astro?.frontmatter !== 'undefined') {
      file.data.astro.frontmatter.readingTime = readingTime;
    }
  };
};

export const responsiveTablesRehypePlugin: RehypePlugin = () => {
  return function (tree) {
    if (!tree.children) return;

    for (let i = 0; i < tree.children.length; i++) {
      const child = tree.children[i];

      if (child.type === 'element' && child.tagName === 'table') {
        // No celular a tabela vira um cartão por linha, então cada célula
        // precisa carregar o nome da coluna dela. O nome vem do cabeçalho
        // da própria tabela, nunca de uma lista fixa.
        type El = {
          type: string;
          tagName?: string;
          value?: string;
          properties?: Record<string, unknown>;
          children?: El[];
        };
        const textoDe = (n: El): string =>
          n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(textoDe).join('');
        const filhos = (n: El, nome: string) => (n.children ?? []).filter((c) => c.tagName === nome);
        const tabela = child as unknown as El;
        const cabecalho = filhos(tabela, 'thead')[0];
        const titulos = cabecalho
          ? filhos(filhos(cabecalho, 'tr')[0] ?? cabecalho, 'th').map((th) => textoDe(th).trim())
          : [];
        for (const corpo of filhos(tabela, 'tbody')) {
          for (const linha of filhos(corpo, 'tr')) {
            filhos(linha, 'td').forEach((celula, j) => {
              if (titulos[j]) celula.properties = { ...(celula.properties ?? {}), 'data-label': titulos[j] };
            });
          }
        }
        tree.children[i] = {
          type: 'element',
          tagName: 'div',
          properties: {
            style: 'overflow:auto',
          },
          children: [child],
        };

        i++;
      }
    }
  };
};

// Chamada no meio do artigo, antes do terceiro título de seção. Quem não
// termina texto longo também vê a oferta. É só uma chamada com botão para
// o formulário do fim: o mesmo formulário do Kit duas vezes na página
// quebra o cadastro.
export const captacaoMeioRehypePlugin: RehypePlugin = () => {
  return function (tree, file) {
    if (!tree.children) return;
    const fm = (file?.data?.astro?.frontmatter ?? {}) as Record<string, unknown>;
    if (!fm.title) return;
    // Exceção estreita, página a página: só quem marcar semCaptacao
    // no frontmatter fica sem a chamada. Hoje é só a política de
    // privacidade. Artigo nenhum marca, então artigo nenhum muda.
    if (fm.semCaptacao) return;
    const tags = Array.isArray(fm.tags) ? fm.tags.join(' ') : '';
    const intencao = detectarIntencao([String(fm.title), String(fm.category ?? ''), tags]);
    const oferta = OFERTAS[intencao];

    // Os artigos antigos são HTML cru dentro do markdown, então o título
    // de seção chega como texto cru, não como elemento. Os novos, em
    // markdown de verdade, chegam como elemento. Os dois casos entram.
    // O tipo oficial não conhece o nó de HTML cru, mas ele existe em tempo de geração.
    type No = { type: string; tagName?: string; value?: string };
    let vistos = 0;
    let onde = -1;
    for (let i = 0; i < tree.children.length && onde < 0; i++) {
      const child = tree.children[i] as No;
      if (child.type === 'element' && child.tagName === 'h2') {
        vistos++;
        if (vistos === 3) onde = i;
      } else if (child.type === 'raw' && typeof child.value === 'string') {
        const posicoes = [...child.value.matchAll(/<h2[\s>]/g)].map((m) => m.index ?? 0);
        for (const pos of posicoes) {
          vistos++;
          if (vistos === 3) {
            const antes = child.value.slice(0, pos);
            const depois = child.value.slice(pos);
            tree.children.splice(i, 1, { ...child, value: antes } as never, { ...child, value: depois } as never);
            onde = i + 1;
            break;
          }
        }
      }
    }
    if (vistos < 2) return;
    if (onde < 0) onde = tree.children.length;

    tree.children.splice(onde, 0, {
      type: 'element',
      tagName: 'aside',
      properties: {
        style:
          'border:1px solid #e5e7eb;border-left:4px solid #098B18;border-radius:12px;padding:20px 22px;margin:32px 0',
      },
      children: [
        {
          type: 'element',
          tagName: 'p',
          properties: { style: 'font-weight:700;margin:0 0 6px' },
          children: [{ type: 'text', value: oferta.titulo }],
        },
        {
          type: 'element',
          tagName: 'p',
          properties: { style: 'margin:0 0 14px;font-size:0.95em' },
          children: [{ type: 'text', value: oferta.texto }],
        },
        {
          type: 'element',
          tagName: 'a',
          properties: {
            href: '#captacao',
            style:
              'display:inline-block;background:#098B18;color:#fff;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none',
          },
          children: [{ type: 'text', value: oferta.chamada }],
        },
      ],
    } as never);
  };
};
