// Captação de e-mails por interesse do leitor.
//
// Três interesses, não doze: lote, primeiro imóvel e casa em condomínio.
// São as mesmas três etiquetas criadas no Kit (interesse-lote,
// interesse-primeiro-imovel, interesse-casa-condominio). O texto da oferta
// muda conforme o artigo; o formulário é um só, e é nele que a pessoa marca
// o que procura. Assim trocar a oferta um dia é editar este arquivo, e não
// 116 artigos.

import listaViva from '~/data/tabela-viva.json';

export type Intencao = 'lote' | 'primeiro-imovel' | 'casa-condominio' | 'geral';

// Numero exato sincronizado (Diego, 2026-12-23): o total absoluto de
// unidades disponiveis para venda do CRM interno aparece igual em tres
// lugares: a pagina da tabela conferida, este cartao e o titulo do
// formulario de captura do site. A fonte e uma so: o campo
// unidades_disponiveis_total da lista viva, recalculado do CRM a cada
// geracao da lista. Sem "mais de": o numero e o exato do dia.
const UNIDADES = listaViva.unidades_disponiveis_total as number | undefined;
const UNIDADES_FMT = UNIDADES ? UNIDADES.toLocaleString('pt-BR') : null;

export const TABELA_URL = '/blog/tabela-conferida';

// Titulo limpo, sem "com preco conferido": Diego reviu em 2026-12-19 e
// achou forcado, porque o texto logo abaixo ja fala da conferencia e da
// data. Vale para as tres ofertas que tinham a frase. A conferencia
// continua dita no texto do cartao e na pagina da lista.

// Cartao curto (Diego, 2026-12-20): o texto antigo falava de
// R$ 550 mil e de tres interesses, e ficou desatualizado quando as
// opcoes viraram cinco. Agora e um texto so, em todo lugar. Quem
// diz o que procura e a pessoa, marcando abaixo. Sem prometer
// frequencia, sem "gratis", sem prometer aviso na hora em que o
// imovel entra (isso e o "me avisa" do WhatsApp, nao o e-mail).
// Cartao persuasivo (Diego, 2026-12-20): "sem encher a sua caixa"
// traz a ideia negativa. O que converte e beneficio concreto e
// especifico: o numero de imoveis no titulo (numero exato da lista
// viva desde 2026-12-23, regra junto do titulo abaixo), a pessoa diz o que
// procura e recebe separado,
// com foto, bairro e preco, economizando horas de procura.
// Botao diz o ganho, nao "enviar". Sem promessa falsa: nada de
// ver antes dos outros, frequencia, gratis, nem preco conferido
// de todos (conferido e so quem confirmou, e isso a lista mostra).
const CARTAO = {
  // O titulo continua resolvido aqui: o plugin do cartao
  // intermediario (frontmatter.ts) e o componente usam oferta.titulo
  // direto, sem trocar nada.
  // O numero do titulo e o total exato da lista viva (regra de
  // 2026-12-23 junto da constante UNIDADES, no topo deste arquivo):
  // sincroniza com a pagina da tabela e com o formulario do site a
  // cada geracao da lista. Sem o numero, o titulo sai sem ele.
  // A segunda parte do titulo ("Seu novo lar pode estar aqui") e
  // texto de Diego em 2026-12-22.
  titulo: UNIDADES_FMT
    ? `${UNIDADES_FMT} imóveis em Indaiatuba. Seu novo lar pode estar aqui`
    : 'Imóveis em Indaiatuba. Seu novo lar pode estar aqui',
  texto:
    'Marque o que você procura e a gente separa os imóveis certos: foto, bairro e preço, direto no seu e-mail. Você fica sabendo das boas opções em dois minutos, sem passar horas procurando.',
  chamada: 'Quero ver os imóveis',
};

export const OFERTAS: Record<Intencao, { titulo: string; texto: string; chamada: string }> = {
  lote: CARTAO,
  'primeiro-imovel': CARTAO,
  'casa-condominio': CARTAO,
  geral: CARTAO,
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
// Em 2026-12-22 Diego trocou o primeiro tema: saiu a faixa de
// preco (casa ate R$ 400 mil), entrou casa em bairro aberto. O
// numero da etiqueta no Kit e o mesmo (27623426); o que mudou foi
// o rotulo, a pagina e o recorte dela (ver a pagina nova). A pagina
// antiga redireciona para a nova em public/_redirects.
export const TEMAS_BUSCA = [
  {
    pagina: '/blog/casas-em-bairro-aberto-em-indaiatuba',
    etiqueta: 'busca-casas-bairro-aberto',
    tagId: 27623426,
    rotulo: 'Casa em bairro aberto',
  },
  {
    pagina: '/blog/apartamentos-a-venda-em-indaiatuba',
    etiqueta: 'busca-apartamentos',
    tagId: 27623427,
    rotulo: 'Apartamento',
  },
  {
    pagina: '/blog/casas-em-condominio-em-indaiatuba',
    etiqueta: 'busca-casas-condominio',
    tagId: 27623428,
    rotulo: 'Casa em condomínio',
  },
  {
    pagina: '/blog/lotes-em-condominio-em-indaiatuba',
    etiqueta: 'busca-lotes-condominio',
    tagId: 27623429,
    rotulo: 'Lote em condomínio',
  },
  {
    pagina: '/blog/lancamentos-em-indaiatuba',
    etiqueta: 'busca-lancamentos',
    tagId: 27623430,
    rotulo: 'Lançamento, ainda em obra',
  },
] as const;
