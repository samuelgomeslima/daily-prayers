export type ExamQuestion = {
  /** Saved on the device when marked: never reuse or renumber an id. */
  id: string;
  text: string;
};

export type ExamSection = {
  id: string;
  title: string;
  subtitle: string;
  questions: ExamQuestion[];
};

function section(id: string, title: string, subtitle: string, questions: [string, string][]): ExamSection {
  return {
    id,
    title,
    subtitle,
    questions: questions.map(([key, text]) => ({ id: `${id}.${key}`, text })),
  };
}

export const EXAM_SECTIONS: ExamSection[] = [
  section('last-confession', 'Minha última confissão', 'Antes de começar', [
    ['hidden', 'Escondi de propósito algum pecado grave em uma confissão anterior?'],
    ['penance', 'Deixei de cumprir a penitência que recebi?'],
    ['repair', 'Deixei de reparar um mal que podia reparar?'],
    ['resolution', 'Voltei às mesmas faltas sem lutar nem evitar as ocasiões?'],
  ]),
  section('c1', '1º Mandamento', 'Amar a Deus sobre todas as coisas', [
    ['prayer', 'Deixei a oração de lado ou rezei sem nenhuma atenção?'],
    ['first-place', 'Coloquei dinheiro, trabalho, prazer ou a opinião dos outros no lugar de Deus?'],
    ['faith', 'Neguei a fé, rejeitei algo que a Igreja ensina ou alimentei dúvidas sem buscar respostas?'],
    ['formation', 'Descuidei de conhecer melhor a minha fé?'],
    ['despair', 'Desesperei da misericórdia de Deus, ou abusei dela para continuar pecando?'],
    ['superstition', 'Recorri a horóscopo, tarô, adivinhação, magia, espiritismo ou superstições?'],
    ['sacred', 'Tratei sem respeito os sacramentos, lugares ou objetos sagrados?'],
    ['communion', 'Comunguei sabendo que estava em pecado grave?'],
    ['shame', 'Tive vergonha de me mostrar cristão?'],
  ]),
  section('c2', '2º Mandamento', 'Não tomar seu santo Nome em vão', [
    ['vain', 'Usei o nome de Deus, de Nossa Senhora ou dos santos sem respeito?'],
    ['blasphemy', 'Blasfemei ou falei com revolta contra Deus?'],
    ['oath', 'Jurei falso ou jurei sem necessidade?'],
    ['promises', 'Deixei de cumprir votos ou promessas que fiz a Deus?'],
  ]),
  section('c3', '3º Mandamento', 'Guardar domingos e festas', [
    ['mass', 'Faltei à Missa no domingo ou em dia santo de guarda por culpa minha?'],
    ['late', 'Cheguei tarde ou saí antes do fim da Missa sem motivo?'],
    ['attention', 'Participei da Missa distraído por vontade própria ou atrapalhei os outros?'],
    ['rest', 'Trabalhei sem necessidade no domingo, ou fiz outros trabalharem?'],
    ['family', 'Deixei de fazer do domingo um dia de descanso, família e caridade?'],
  ]),
  section('c4', '4º Mandamento', 'Honrar pai e mãe', [
    ['respect', 'Faltei com respeito, paciência ou gratidão aos meus pais?'],
    ['care', 'Deixei de ajudar meus pais ou familiares idosos, doentes ou necessitados?'],
    ['peace', 'Provoquei brigas ou alimentei divisões na família?'],
    ['obedience', 'Desobedeci, em coisas justas, a quem tem autoridade sobre mim?'],
    ['authority', 'Fui injusto ou duro com quem depende de mim?'],
    ['citizen', 'Descuidei dos meus deveres de cidadão?'],
  ]),
  section('c5', '5º Mandamento', 'Não matar', [
    ['anger', 'Deixei-me levar pela ira, insultei, ameacei ou agredi alguém?'],
    ['hatred', 'Guardei ódio, rancor ou desejo de vingança? Recusei-me a perdoar?'],
    ['contempt', 'Desprezei, humilhei ou discriminei alguém?'],
    ['life', 'Pratiquei, aconselhei ou ajudei um aborto, a eutanásia ou outro atentado contra a vida?'],
    ['self', 'Descuidei gravemente da minha saúde ou fiz mal a mim mesmo?'],
    ['excess', 'Exagerei na comida ou na bebida, ou usei drogas?'],
    ['danger', 'Coloquei vidas em risco, por exemplo ao dirigir com imprudência?'],
    ['scandal', 'Levei alguém a pecar com minhas palavras, exemplo ou insistência?'],
    ['indifference', 'Fui indiferente ao sofrimento de quem eu podia ajudar?'],
  ]),
  section('c6', '6º Mandamento', 'Não pecar contra a castidade', [
    ['alone', 'Cometi atos impuros sozinho?'],
    ['others', 'Tive relações fora do matrimônio ou outros atos impuros com alguém?'],
    ['pornography', 'Procurei pornografia, ou enviei e recebi conteúdo desse tipo?'],
    ['object', 'Tratei outra pessoa como objeto, com olhares, palavras ou gestos?'],
    ['conversation', 'Alimentei conversas e piadas indecentes?'],
    ['occasions', 'Coloquei-me sem necessidade em situações que me levam a pecar contra a castidade?'],
  ]),
  section('c7', '7º Mandamento', 'Não furtar', [
    ['theft', 'Peguei, usei ou danifiquei o que não era meu?'],
    ['return', 'Deixei de devolver ou de reparar o que devia?'],
    ['fraud', 'Enganei alguém em negócios, provas, impostos ou no trabalho?'],
    ['debts', 'Deixei de pagar dívidas que podia pagar, ou de pagar o salário justo?'],
    ['waste', 'Desperdicei dinheiro ou bens, ou arrisquei no jogo o que era necessário?'],
    ['poor', 'Fui avarento e deixei de partilhar com quem precisa?'],
    ['creation', 'Descuidei da natureza e dos bens que são de todos?'],
  ]),
  section('c8', '8º Mandamento', 'Não levantar falso testemunho', [
    ['lie', 'Menti ou escondi a verdade de quem tinha direito a ela?'],
    ['slander', 'Acusei alguém falsamente?'],
    ['gossip', 'Falei mal dos outros ou contei seus defeitos sem necessidade?'],
    ['judgment', 'Julguei alguém sem conhecer os fatos?'],
    ['secret', 'Revelei algo que me contaram em segredo?'],
    ['internet', 'Espalhei notícias falsas, ofensas ou boatos na internet?'],
    ['hypocrisy', 'Fingi ser o que não sou, por vaidade ou interesse?'],
  ]),
  section('c9', '9º Mandamento', 'Não desejar a mulher do próximo', [
    ['thoughts', 'Aceitei e alimentei por vontade própria pensamentos ou desejos impuros?'],
    ['desire', 'Desejei ou procurei conquistar alguém comprometido, ou sendo eu comprometido?'],
    ['guard', 'Descuidei do que vejo, leio e acompanho, sabendo que me faria mal?'],
    ['modesty', 'Faltei com o pudor no modo de me portar ou me expor?'],
  ]),
  section('c10', '10º Mandamento', 'Não cobiçar as coisas alheias', [
    ['envy', 'Tive inveja dos bens, dons ou conquistas dos outros?'],
    ['joy', 'Alegrei-me com o mal de alguém ou me entristeci com o seu bem?'],
    ['greed', 'Vivi preso ao desejo de ter sempre mais?'],
    ['ungrateful', 'Reclamei do que tenho em vez de agradecer a Deus?'],
  ]),
  section('church', 'Mandamentos da Igreja', 'Catecismo, 2041 a 2043', [
    ['confession', 'Passei mais de um ano sem confessar meus pecados graves?'],
    ['easter', 'Deixei de comungar ao menos uma vez no tempo da Páscoa?'],
    ['fasting', 'Deixei de cumprir o jejum, a abstinência ou a penitência que a Igreja pede?'],
    ['support', 'Deixei de ajudar a Igreja em suas necessidades, conforme posso?'],
  ]),
  section('heart', 'Raízes do pecado', 'Atitudes do coração', [
    ['pride', 'Fui orgulhoso, quis ter sempre razão ou não aceitei ser corrigido?'],
    ['vanity', 'Busquei elogios e reconhecimento acima de tudo?'],
    ['sloth', 'Por preguiça, deixei de fazer o bem que podia fazer?'],
    ['time', 'Desperdicei tempo, no celular ou em distrações, em prejuízo dos meus deveres?'],
    ['trust', 'Deixei-me levar pelo desânimo, sem confiar em Deus?'],
  ]),
  section('marriage', 'Para quem é casado', 'Deveres do matrimônio', [
    ['fidelity', 'Fui infiel ao meu cônjuge em atos, conversas ou desejos?'],
    ['care', 'Faltei com carinho, atenção, diálogo ou ajuda em casa?'],
    ['harm', 'Fui agressivo, controlador ou humilhei meu cônjuge?'],
    ['openness', 'Fechei nosso matrimônio à vida, contra o que a Igreja ensina?'],
    ['pray', 'Deixei de rezar pelo meu cônjuge e com ele?'],
  ]),
  section('children', 'Para quem tem filhos', 'Deveres de pai e mãe', [
    ['faith', 'Descuidei da educação dos meus filhos na fé?'],
    ['time', 'Deixei de lhes dar tempo, atenção e carinho?'],
    ['example', 'Dei mau exemplo aos meus filhos?'],
    ['discipline', 'Corrigi com raiva ou injustiça, ou deixei de corrigir quando era preciso?'],
  ]),
  section('work', 'Trabalho e estudos', 'Deveres de cada dia', [
    ['duty', 'Fiz meu trabalho ou meus estudos com negligência?'],
    ['justice', 'Prejudiquei colegas, clientes, empregados ou empregadores?'],
    ['balance', 'Deixei o trabalho tomar o lugar da família, do descanso ou de Deus?'],
  ]),
];

export const EXAM_GUIDANCE = [
  'Procure um lugar tranquilo e peça luz ao Espírito Santo. Leia sem pressa e marque o que pesar na consciência.',
  'O pecado é mortal quando a matéria é grave e a pessoa age com pleno conhecimento e consentimento deliberado (Catecismo, 1857). Diga ao sacerdote todos os pecados mortais de que se lembrar, com o número de vezes, ao menos aproximado. Confessar os veniais não é obrigatório, mas é muito recomendado.',
  'O exame serve para encontrar a misericórdia de Deus, não para alimentar a angústia. Se você tem escrúpulos ou dúvidas, converse com o sacerdote.',
];

export const CONFESSION_STEPS = [
  { title: 'Arrependa-se', text: 'Peça perdão a Deus de coração e decida não voltar a pecar.' },
  {
    title: 'Comece a confissão',
    text: 'Faça o sinal da cruz e diga: “Padre, dai-me a vossa bênção, porque pequei. Minha última confissão foi há…”.',
  },
  {
    title: 'Diga os seus pecados',
    text: 'Seja simples, claro e completo. Não é preciso contar detalhes nem os pecados dos outros. Se ficar com vergonha, peça ajuda ao padre: ele nunca pode revelar o que ouviu.',
  },
  { title: 'Ouça e receba a penitência', text: 'Escute o conselho e pergunte se não entender.' },
  { title: 'Reze o ato de contrição', text: 'Use a oração abaixo ou suas próprias palavras.' },
  {
    title: 'Receba a absolvição',
    text: 'O sacerdote absolve em nome do Pai, do Filho e do Espírito Santo. Responda: “Amém”.',
  },
  { title: 'Cumpra a penitência', text: 'Faça isso o quanto antes e agradeça a Deus.' },
];
