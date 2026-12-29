import type { Language } from '@/utils/languages';

type Url = `https://${string}`;

type Links = {
  readings: Url;
  /** Who publishes the readings and the saints. */
  source: string;
  saint: Url;
  saintSource: string;
  vaticanNews: Url;
  vatican: Url;
  catechism: Url;
};

/** The pages of the Church in each language. */
export const LINKS: Record<Language, Links> = {
  'pt-BR': {
    readings: 'https://liturgia.cancaonova.com/pb/',
    source: 'Canção Nova',
    saint: 'https://santo.cancaonova.com/',
    saintSource: 'Canção Nova',
    vaticanNews: 'https://www.vaticannews.va/pt.html',
    vatican: 'https://www.vatican.va/content/vatican/pt.html',
    catechism: 'https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html',
  },
  'en-US': {
    readings: 'https://bible.usccb.org/',
    source: 'USCCB',
    saint: 'https://www.vaticannews.va/en/saints.html',
    saintSource: 'Vatican News',
    vaticanNews: 'https://www.vaticannews.va/en.html',
    vatican: 'https://www.vatican.va/content/vatican/en.html',
    catechism: 'https://www.vatican.va/archive/ENG0015/_INDEX.HTM',
  },
  'it-IT': {
    readings: 'https://www.vaticannews.va/it/vangelo-del-giorno-e-parola-del-giorno.html',
    source: 'Vatican News',
    saint: 'https://www.vaticannews.va/it/santo-del-giorno.html',
    saintSource: 'Vatican News',
    vaticanNews: 'https://www.vaticannews.va/it.html',
    vatican: 'https://www.vatican.va/content/vatican/it.html',
    catechism: 'https://www.vatican.va/archive/catechism_it/index_it.htm',
  },
};
