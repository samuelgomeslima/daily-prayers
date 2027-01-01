/** The address that goes out in links and that other sites read. */
const SITE_URL = 'https://www.santificaivos.com.br';

type Video = {
  /** Names public/videos/<id>.mp4 and <id>.jpg, and goes in the link, so it must not change. */
  id: string;
  title: string;
  description: string;
  /** How the file is called on the device of whoever downloads it. */
  fileName: string;
};

/** The videos of the page /how-to-use. The first one opens when the link does not say which. */
export const HOW_TO_USE_VIDEOS: [Video, ...Video[]] = [
  {
    id: 'overview',
    title: 'Conheça o Santificai-vos',
    description: 'Um resumo do app: plano de vida, terço, orações, novenas e as cores do ano litúrgico.',
    fileName: 'santificai-vos-resumo.mp4',
  },
  {
    id: 'rosary',
    title: 'Reze o terço sem se perder',
    description: 'Os mistérios do dia, a meditação de cada um e o texto das orações, conta por conta.',
    fileName: 'santificai-vos-terco.mp4',
  },
  {
    id: 'life-plan',
    title: 'Monte o seu plano de vida',
    description: 'Escolha as suas práticas, defina o dia e o horário e marque o que já cumpriu.',
    fileName: 'santificai-vos-plano-de-vida.mp4',
  },
  {
    id: 'prayers',
    title: 'Encontre as orações',
    description: 'Busque pelo nome ou por um trecho, leia em português e em latim e marque o que rezou.',
    fileName: 'santificai-vos-oracoes.mp4',
  },
  {
    id: 'novenas',
    title: 'Não perca a próxima novena',
    description: 'Escolha as novenas que quer rezar, receba o aviso na tela Hoje e reze com o texto de cada dia.',
    fileName: 'santificai-vos-novenas.mp4',
  },
  {
    id: 'confession',
    title: 'Prepare-se para a confissão',
    description: 'Faça o exame de consciência, veja o passo a passo e guarde a data para receber o lembrete mensal.',
    fileName: 'santificai-vos-confissao.mp4',
  },
  {
    id: 'mass',
    title: 'Encontre missas e confissões em Belo Horizonte',
    description: 'Veja os horários por dia e por bairro e marque no calendário as missas a que você foi.',
    fileName: 'santificai-vos-missas.mp4',
  },
  {
    id: 'assistant',
    title: 'Registre o seu dia com o assistente',
    description: 'Escreva o que rezou, e a IA marca para você; ela também sugere mudanças no plano, que só valem quando você confirma.',
    fileName: 'santificai-vos-assistente.mp4',
  },
  {
    id: 'doctrine',
    title: 'Tire dúvidas sobre a fé',
    description: 'Pergunte com as suas palavras e receba uma resposta com o trecho do documento da Igreja para conferir.',
    fileName: 'santificai-vos-doutrina.mp4',
  },
  {
    id: 'my-space',
    title: 'Guarde anotações e veja o seu mês',
    description: 'Anote reflexões, encontre-as pelo sentido, veja a retrospectiva do mês e escolha o tema e o idioma.',
    fileName: 'santificai-vos-meu-espaco.mp4',
  },
];

export const findVideo = (id: unknown) =>
  HOW_TO_USE_VIDEOS.find((video) => video.id === id) ?? HOW_TO_USE_VIDEOS[0];

/** On this same site, because a browser only downloads files from the site it is on. */
export const videoPath = ({ id }: Video) => `/videos/${id}.mp4`;
export const posterPath = ({ id }: Video) => `/videos/${id}.jpg`;
export const videoPageUrl = ({ id }: Video) => `${SITE_URL}/how-to-use?video=${id}`;

export type HowToUseVideo = Video;

/** What a conversation shows with the link, for any of the videos. It needs the whole address. */
export const PAGE_URL = `${SITE_URL}/how-to-use`;
export const LINK_PREVIEW_URL = `${SITE_URL}/videos/link-preview.jpg`;
