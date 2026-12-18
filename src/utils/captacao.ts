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

export const OFERTAS: Record<Intencao, { titulo: string; texto: string; chamada: string }> = {
  lote: {
    titulo: 'A tabela de lotes conferidos de Indaiatuba',
    texto:
      'Loteamentos e lotes de revenda do nosso cadastro, com área, preço, registro quando temos e a data da conferência. Onde não temos o dado, está escrito que não temos. De 15 em 15 dias mandamos a atualização.',
    chamada: 'Quero a tabela de lotes',
  },
  'primeiro-imovel': {
    titulo: 'O que cabe até R$ 550 mil em Indaiatuba',
    texto:
      'Casas e apartamentos do nosso cadastro nessa faixa, com área, quartos, condomínio e IPTU por mês quando temos, e a data da conferência. Sem taxa, sem parcela e sem promessa de financiamento: isso se conversa com os números do dia.',
    chamada: 'Quero ver o que cabe até R$ 550 mil',
  },
  'casa-condominio': {
    titulo: 'Casas em condomínio conferidas em Indaiatuba',
    texto:
      'As casas em condomínio do nosso cadastro com terreno, área construída, condomínio e IPTU por mês, e a data da conferência. Lista menor e certa, em vez de lista grande com número em disputa.',
    chamada: 'Quero a lista de casas em condomínio',
  },
  geral: {
    titulo: 'A tabela conferida de imóveis de Indaiatuba',
    texto:
      'Lotes, imóveis até R$ 550 mil e casas em condomínio do nosso cadastro, com a data da conferência. De 15 em 15 dias mandamos a atualização. Pode sair quando quiser.',
    chamada: 'Quero receber a tabela',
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
