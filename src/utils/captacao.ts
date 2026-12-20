// Captação de e-mails por interesse do leitor.
//
// Três interesses, não doze: lote, primeiro imóvel e casa em condomínio.
// São as mesmas três etiquetas criadas no Kit (interesse-lote,
// interesse-primeiro-imovel, interesse-casa-condominio). O texto da oferta
// muda conforme o artigo; o formulário é um só, e é nele que a pessoa marca
// o que procura. Assim trocar a oferta um dia é editar este arquivo, e não
// 116 artigos.

export type Intencao = 'lote' | 'primeiro-imovel' | 'casa-condominio' | 'geral';

export const TABELA_URL = '/blog/tabela-conferida';

// Titulo limpo, sem "com preco conferido": Diego reviu em 2026-12-19 e
// achou forcado, porque o texto logo abaixo ja fala da conferencia e da
// data. Vale para as tres ofertas que tinham a frase. A conferencia
// continua dita no texto do cartao e na pagina da lista.

export const OFERTAS: Record<Intencao, { titulo: string; texto: string; chamada: string }> = {
  lote: {
    titulo: 'Lotes em Indaiatuba',
    texto:
      'A gente junta os loteamentos e os lotes de revenda que temos hoje. Tamanho, preço e a data em que conferimos, tudo escrito. Se a gente ainda não sabe alguma coisa, está escrito também. Sem surpresa. A gente manda a lista nova no seu e-mail.',
    chamada: 'Quero a lista de lotes',
  },
  'primeiro-imovel': {
    titulo: 'O que dá para comprar até R$ 550 mil em Indaiatuba',
    texto:
      'Casas e apartamentos nessa faixa de preço, com tamanho, quartos e a data em que conferimos. Quando a gente sabe o condomínio e o IPTU do mês, eles vão junto. Assim você vê o preço da casa e o custo de morar nela. A gente manda a lista nova no seu e-mail.',
    chamada: 'Quero ver o que cabe até R$ 550 mil',
  },
  'casa-condominio': {
    titulo: 'Casas em condomínio em Indaiatuba',
    texto:
      'As casas em condomínio que temos hoje. Terreno, tamanho da casa, condomínio e IPTU do mês, quando a gente sabe. E a data em que conferimos, escrita na lista. Lista curta, mas só com o que a gente tem certeza. A gente manda a lista nova no seu e-mail.',
    chamada: 'Quero a lista de casas em condomínio',
  },
  geral: {
    titulo: 'Imóveis em Indaiatuba',
    texto:
      'Lotes, casas e apartamentos até R$ 550 mil e casas em condomínio. Preço, tamanho e a data em que conferimos, tudo escrito. A gente manda a lista nova no seu e-mail. Pode sair quando quiser.',
    chamada: 'Quero receber a lista',
  },
};

const semAcento = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Lê título, endereço, categoria e etiquetas do artigo. A ordem importa:
// artigo de financiamento de lote é, antes de tudo, de quem está contando
// o dinheiro; artigo de lote em condomínio é de quem procura lote.
export function detectarIntencao(partes: (string | undefined | null)[]): Intencao {
  const texto = semAcento(partes.filter(Boolean).join(' '));
  if (/minha casa|minha-casa|financi|credito|mcmv|primeiro imovel|primeiro-imovel|entrada|fgts/.test(texto))
    return 'primeiro-imovel';
  if (/\blote|loteamento|terreno/.test(texto)) return 'lote';
  if (/condominio/.test(texto)) return 'casa-condominio';
  if (/apartamento|compacto|dois dormitorios|dois-dormitorios/.test(texto)) return 'primeiro-imovel';
  return 'geral';
}

// As cinco paginas de busca existem para captar interesse, nao sao
// artigo (Diego, 2026-12-20). Cada uma tem a sua etiqueta no Kit,
// criada em 2026-12-20. Estes cinco temas SAO as opcoes de
// "O que voce procura?" no formulario, em todo lugar: artigo e
// pagina de busca. Na pagina de busca, o tema dela ja vem marcado.
// As tres etiquetas antigas sairam da tela (Diego viu as tres em
// 2026-12-20 e mandou corrigir).
export const TEMAS_BUSCA = [
  { pagina: '/blog/casas-ate-400-mil-em-indaiatuba', etiqueta: 'busca-casas-ate-400-mil', tagId: 27623426, rotulo: 'Casa até R$ 400 mil' },
  { pagina: '/blog/apartamentos-a-venda-em-indaiatuba', etiqueta: 'busca-apartamentos', tagId: 27623427, rotulo: 'Apartamento' },
  { pagina: '/blog/casas-em-condominio-em-indaiatuba', etiqueta: 'busca-casas-condominio', tagId: 27623428, rotulo: 'Casa em condomínio' },
  { pagina: '/blog/lotes-em-condominio-em-indaiatuba', etiqueta: 'busca-lotes-condominio', tagId: 27623429, rotulo: 'Lote em condomínio' },
  { pagina: '/blog/lancamentos-em-indaiatuba', etiqueta: 'busca-lancamentos', tagId: 27623430, rotulo: 'Lançamento, ainda em obra' },
] as const;
