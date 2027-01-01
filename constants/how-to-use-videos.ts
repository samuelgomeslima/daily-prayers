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
    description: 'Veja em 39 segundos como organizar sua vida de oração.',
    fileName: 'santificai-vos-resumo.mp4',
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
