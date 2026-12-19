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

// Chamada no meio do artigo, perto da metade do texto. Quem não termina
// texto longo também vê a oferta. É só uma chamada com botão para o
// formulário do fim: o mesmo formulário do Kit duas vezes na página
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

    // O lugar é pela proporção do texto, não pela contagem de seções.
    // A regra velha punha a chamada antes da terceira seção e, quando o
    // artigo só tinha duas, no final do texto, grudada no formulário do
    // fim (caso do Jardim Residencial Dona Lucilla, apontado por Diego em
    // 2026-12-19). Agora ela procura a seção mais perto da metade, entre
    // 28% e 72% do texto visível. Artigo sem seção nessa faixa usa a
    // quebra de parágrafo mais perto da metade. Artigo curto, com menos
    // de 2.500 caracteres visíveis, fica só com o formulário do fim.
    // Os artigos antigos são HTML cru dentro do markdown, então o título
    // de seção chega como texto cru, não como elemento. Os novos, em
    // markdown de verdade, chegam como elemento. Os dois casos entram.
    // O tipo oficial não conhece o nó de HTML cru, mas ele existe em tempo de geração.
    type No = { type: string; tagName?: string; value?: string; children?: No[] };
    type Ponto = { indice: number; posicao?: number; antes: number; secao: boolean };
    const tamanhoCru = (html: string): number =>
      html
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]+>/g, ' ').length;
    const tamanhoVisivel = (no: No): number => {
      if (no.type === 'text') return (no.value ?? '').length;
      if (no.type === 'raw') return tamanhoCru(no.value ?? '');
      if (no.tagName === 'script' || no.tagName === 'style') return 0;
      return (no.children ?? []).reduce((soma, filho) => soma + tamanhoVisivel(filho), 0);
    };

    const pontos: Ponto[] = [];
    let acumulado = 0;
    tree.children.forEach((filho, indice) => {
      const child = filho as No;
      if (child.type === 'element' && child.tagName === 'h2') {
        pontos.push({ indice, antes: acumulado, secao: true });
      } else if (child.type === 'element' && child.tagName === 'p') {
        pontos.push({ indice, antes: acumulado, secao: false });
      } else if (child.type === 'raw' && typeof child.value === 'string') {
        for (const m of child.value.matchAll(/<h2[\s>]/g)) {
          const posicao = m.index ?? 0;
          pontos.push({ indice, posicao, antes: acumulado + tamanhoCru(child.value.slice(0, posicao)), secao: true });
        }
        for (const m of child.value.matchAll(/<\/p>/g)) {
          const posicao = (m.index ?? 0) + m[0].length;
          pontos.push({ indice, posicao, antes: acumulado + tamanhoCru(child.value.slice(0, posicao)), secao: false });
        }
      }
      acumulado += tamanhoVisivel(child);
    });

    const total = acumulado;
    if (total < 2500) return;
    const naFaixa = pontos.filter((p) => p.antes / total >= 0.28 && p.antes / total <= 0.72);
    const secoes = naFaixa.filter((p) => p.secao);
    const candidatos = secoes.length > 0 ? secoes : naFaixa;
    if (candidatos.length === 0) return;
    const ponto = candidatos.reduce((melhor, p) =>
      Math.abs(p.antes / total - 0.5) < Math.abs(melhor.antes / total - 0.5) ? p : melhor
    );

    let onde = ponto.indice;
    if (ponto.posicao !== undefined) {
      const child = tree.children[ponto.indice] as No;
      const valor = child.value ?? '';
      tree.children.splice(
        ponto.indice,
        1,
        { ...child, value: valor.slice(0, ponto.posicao) } as never,
        { ...child, value: valor.slice(ponto.posicao) } as never
      );
      onde = ponto.indice + 1;
    }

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
              'display:inline-block;background:#098B18;color:#ffffff !important;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none',
          },
          children: [{ type: 'text', value: oferta.chamada }],
        },
      ],
    } as never);
  };
};
