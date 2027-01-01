/** The address that goes out in links and that other sites read. */
const SITE_URL = 'https://www.santificaivos.com.br';

/**
 * The video of the page /how-to-use. To change it, replace the files in public/videos. Everything
 * there is public as soon as it is merged.
 */
export const HOW_TO_USE_VIDEO = {
  pageUrl: `${SITE_URL}/how-to-use`,
  /** On this same site, because a browser only downloads files from the site it is on. */
  path: '/videos/how-to-use.mp4',
  poster: '/videos/how-to-use-poster.jpg',
  /** What a conversation shows with the link. It needs the whole address. */
  previewUrl: `${SITE_URL}/videos/how-to-use-preview.jpg`,
  /** How the file is called on the device of whoever downloads it. */
  fileName: 'santificai-vos-como-usar.mp4',
};
