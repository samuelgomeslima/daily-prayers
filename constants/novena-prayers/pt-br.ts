import type { NovenaPart, NovenaText } from './types';

const PRAYERS = 'Pai-Nosso, Ave-Maria e Glória ao Pai.';
const RACCOLTA =
  'Da Raccolta, a coleção oficial de orações com indulgência da Santa Sé (Roma, 1886), traduzida do italiano para este app.';
const THREE_HAIL_MARYS = 'Três Ave-Marias.';

const FOR_THE_POPE: NovenaPart = {
  title: 'Pelo Papa e pela Igreja',
  text: `Ó Deus, pastor e guia de todos os fiéis, olhai com bondade para o vosso servo, o Papa, a quem quisestes pôr à frente da vossa Igreja como pastor; concedei-lhe, nós vos pedimos, fazer o bem, com a palavra e com o exemplo, àqueles a quem preside, para que chegue à vida eterna com o rebanho que lhe foi confiado.

Ó Deus, nosso refúgio e nossa força, fonte de toda piedade, atendei às súplicas da vossa Igreja e fazei que alcancemos de verdade o que pedimos com fé. Por Cristo, Senhor nosso. Amém.`,
};

const assumptionDay = (title: string, meditation: string, prayers: string[], praise: string) => ({
  title,
  text: [meditation, ...prayers.map((prayer) => `${prayer} ${THREE_HAIL_MARYS}`), praise].join(
    '\n\n',
  ),
});

const sevenSorrows = [
  `1. Ó esposo puríssimo de Maria Santíssima, glorioso São José, assim como foi grande a aflição do vosso coração na dúvida de deixar a vossa esposa sem mancha, assim foi indizível a alegria quando o Anjo vos revelou o sublime mistério da Encarnação.

Por esta vossa dor e por esta vossa alegria, nós vos pedimos que consoleis a nossa alma, agora e nas últimas dores, com a alegria de uma vida boa e de uma santa morte, semelhante à vossa, entre Jesus e Maria.`,
  `2. Ó felicíssimo patriarca, glorioso São José, escolhido para ser o pai adotivo do Verbo feito homem, a dor que sentistes ao ver nascer em tanta pobreza o Menino Jesus logo se mudou em júbilo celeste, ao ouvir o canto dos anjos e ao ver a glória daquela noite resplandecente.

Por esta vossa dor e por esta vossa alegria, nós vos suplicamos que nos alcanceis, depois do caminho desta vida, ouvir os louvores dos anjos e gozar do esplendor da glória celeste.`,
  `3. Ó cumpridor obedientíssimo das leis divinas, glorioso São José, o sangue preciosíssimo que o Menino Redentor derramou na circuncisão feriu o vosso coração, mas o nome de Jesus o reanimou e o encheu de contentamento.

Por esta vossa dor e por esta vossa alegria, alcançai-nos que, livres de todo vício em vida, morramos com júbilo, tendo no coração e nos lábios o santíssimo nome de Jesus.`,
  `4. Ó santo fidelíssimo, que tomastes parte nos mistérios da nossa redenção, glorioso São José, se a profecia de Simeão sobre o que Jesus e Maria iam sofrer vos causou uma angústia mortal, também vos encheu de feliz alegria pela salvação e gloriosa ressurreição de inúmeras almas, que ele igualmente anunciou.

Por esta vossa dor e por esta vossa alegria, alcançai-nos que sejamos do número daqueles que, pelos méritos de Jesus e pela intercessão da Virgem Mãe, hão de ressuscitar gloriosamente.`,
  `5. Ó guarda vigilantíssimo, íntimo do Filho de Deus encarnado, glorioso São José, quanto sofrestes para sustentar e servir o Filho do Altíssimo, sobretudo na fuga para o Egito; mas quanto também vos alegrastes por ter sempre convosco o próprio Deus, e por ver cair por terra os ídolos dos egípcios.

Por esta vossa dor e por esta vossa alegria, alcançai-nos que, mantendo longe de nós o inimigo infernal, sobretudo com a fuga das ocasiões perigosas, caia do nosso coração todo ídolo de afeto terreno; e que, dedicados inteiramente ao serviço de Jesus e de Maria, só para eles vivamos e com eles felizmente morramos.`,
  `6. Ó anjo da terra, glorioso São José, que admirastes o Rei do céu obediente às vossas ordens, se a vossa consolação ao trazê-lo do Egito foi perturbada pelo temor de Arquelau, tranquilizado pelo Anjo, vivestes alegre em Nazaré com Jesus e Maria.

Por esta vossa dor e por esta vossa alegria, alcançai-nos que, livre o nosso coração de temores nocivos, gozemos da paz de consciência, vivamos seguros com Jesus e Maria e também entre eles morramos.`,
  `7. Ó modelo de toda santidade, glorioso São José, tendo perdido sem culpa vossa o Menino Jesus, com grande dor o procurastes por três dias, até que, com sumo júbilo, encontrastes no templo, entre os doutores, aquele que era a vossa vida.

Por esta vossa dor e por esta vossa alegria, nós vos suplicamos de todo o coração que intercedais por nós, para que nunca nos aconteça perder Jesus por culpa grave; mas, se por suma desgraça o perdermos, fazei que o procuremos com dor incansável até encontrá-lo, sobretudo na hora da nossa morte, para irmos gozar dele no céu e ali cantar convosco, para sempre, as suas divinas misericórdias.`,
]
  .map((prayer) => `${prayer}\n\n${PRAYERS}`)
  .join('\n\n');

export const novenasInPortuguese: Record<string, NovenaText> = {
  'saint-joseph': {
    source: `As sete dores e alegrias de São José, que a Santa Sé recomendou para os dias desta novena. ${RACCOLTA}`,
    before: [{ title: 'As sete dores e alegrias de São José', text: sevenSorrows }],
    after: [
      {
        title: 'Oremos',
        text: `V. Rogai por nós, São José.
R. Para que sejamos dignos das promessas de Cristo.

Ó Deus, que por inefável providência vos dignastes escolher São José para esposo de vossa Mãe Santíssima, concedei-nos que aquele que veneramos na terra como protetor mereçamos tê-lo no céu por intercessor. Vós que viveis e reinais pelos séculos dos séculos. Amém.`,
      },
      { prayer: 'lembrai-vos-sao-jose' },
    ],
  },
  'holy-spirit': {
    source:
      'O hino Veni Creator, traduzido do latim para este app, e a oração são da liturgia de Pentecostes. Os sete Glórias, para pedir os sete dons, estão na Raccolta, a coleção oficial de orações com indulgência da Santa Sé. Leão XIII pediu esta novena a toda a Igreja em 1897.',
    before: [
      {
        title: 'Vinde, Espírito Criador',
        text: `Vinde, Espírito Criador,
visitai as almas dos vossos fiéis,
enchei da graça do alto
os corações que criastes.

Vós sois chamado Consolador,
dom do Deus altíssimo,
fonte viva, fogo, caridade
e unção espiritual.

Vós sois o doador dos sete dons,
o dedo da mão direita do Pai,
a sua promessa verdadeira,
que dá aos lábios a palavra.

Acendei a luz em nossa mente,
infundi o amor em nossos corações,
fortalecei com vossa força constante
a fraqueza do nosso corpo.

Afastai para longe o inimigo,
dai-nos sem demora a paz;
que, tendo-vos por guia,
evitemos todo mal.

Fazei-nos conhecer o Pai,
conhecer também o Filho
e crer sempre em vós,
Espírito de ambos.

Glória a Deus Pai,
e ao Filho, que ressuscitou dos mortos,
e ao Espírito Consolador,
pelos séculos dos séculos. Amém.`,
      },
      {
        title: 'Pelos sete dons',
        text: 'Sete vezes o Glória ao Pai, para pedir os dons da sabedoria, do entendimento, do conselho, da fortaleza, da ciência, da piedade e do temor de Deus.',
      },
    ],
    after: [{ prayer: 'vem-espirito-santo' }],
  },
  'sacred-heart': {
    source: RACCOLTA,
    before: [
      {
        title: 'Oração ao Sagrado Coração',
        text: `Ó Divino Coração do meu Jesus, eu vos adoro com todas as potências da minha alma e vo-las consagro para sempre, com os meus pensamentos, palavras e obras e com todo o meu ser. Quero prestar-vos atos de adoração, de amor e de glória semelhantes, quanto me é possível, aos que vós prestais ao Pai Eterno. Sede, eu vos suplico, o reparador das minhas faltas, o protetor da minha vida, o meu refúgio e abrigo na hora da morte. Pelos gemidos e amarguras em que estivestes mergulhado por mim em todo o curso da vossa vida mortal, concedei-me verdadeira contrição dos meus pecados, desprezo das coisas terrenas, ardente desejo da glória eterna, confiança total nos vossos méritos infinitos e a perseverança final na vossa graça.

Ó Coração de Jesus, todo amor, eu vos ofereço estas humildes orações por mim e por todos os que se unem comigo em espírito para vos adorar. Dignai-vos, por vossa infinita bondade, recebê-las e atendê-las, sobretudo por aquele de nós que primeiro terminar esta vida mortal. Coração dulcíssimo do meu Salvador, derramai sobre ele, na agonia da morte, as vossas consolações interiores; recebei-o nas vossas santas chagas; purificai-o de toda mancha nessa fornalha de amor, para que logo lhe concedais a entrada na vossa glória, e ali ele interceda junto de vós por todos os que ainda vivem neste exílio.

Coração santíssimo do meu amabilíssimo Jesus, quero renovar e oferecer-vos estes atos de adoração e estas orações, por mim, miserável pecador, e por todos os que se unem para vos adorar, em todos os momentos que eu respirar, até o último instante da minha vida. Eu vos recomendo, ó meu Jesus, a santa Igreja, vossa amada Esposa e nossa verdadeira Mãe, as almas que praticam a justiça e todos os pobres pecadores, os aflitos, os agonizantes e todos os homens; não permitais que o sangue derramado por eles lhes seja inútil. Dignai-vos, enfim, acolher estas minhas pobres orações em alívio das almas do Purgatório.`,
      },
      {
        title: 'Ao Coração de Maria',
        text: `Coração amabilíssimo de Maria, que entre os corações de todas as criaturas sois o mais puro, o mais abrasado de amor pelo Coração de Jesus e o mais misericordioso para conosco, pobres pecadores, alcançai-nos do Coração de Jesus, nosso Redentor, as graças que vos pedimos. Amém.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Oremos',
        text: `V. Coração de Jesus, ardente de amor por nós.
R. Inflamai o nosso coração de amor por vós.

Concedei, ó Deus todo-poderoso, que nós, que nos gloriamos no santíssimo Coração do vosso amado Filho e recordamos os principais benefícios do seu amor por nós, nos alegremos com a sua ação e com os seus frutos. Pelo mesmo Cristo, Senhor nosso. Amém.`,
      },
    ],
  },
  'saint-anthony': {
    source:
      'O responsório de Santo Antônio e a sua oração estão na Raccolta, a coleção oficial de orações com indulgência da Santa Sé. A versão em português é do devocionário Âncora de Salvação, do padre José Mach (1880), com a escrita de hoje. A súplica foi traduzida para este app.',
    before: [
      {
        title: 'Responsório de Santo Antônio',
        text: `Se milagres desejais,
recorrei a Santo Antônio;
vereis fugir o demônio
e as tentações infernais.

Recupera-se o perdido,
rompe-se a dura prisão,
e no auge do furacão
cede o mar embravecido.

Pela sua intercessão
foge a peste, o erro, a morte;
o fraco torna-se forte
e torna-se o enfermo são.

Recupera-se o perdido...

Todos os males humanos
se moderam, se retiram:
digam-no aqueles que o viram
e digam-no os paduanos.

Recupera-se o perdido...

Glória ao Pai, ao Filho e ao Espírito Santo.

Recupera-se o perdido...`,
      },
      {
        title: 'Súplica',
        text: `A vós recorremos, poderosíssimo Santo Antônio, em cujo peito ardeu um sublime fogo de caridade para com Deus e para com os pobres. A vós, que fostes digno de ter nos braços o Menino Jesus, que quis nascer pobre, a vós nos dirigimos cheios de confiança, para que peçais ao bom Jesus que se compadeça de nós em nossas grandes tribulações. Alcançai-nos a graça que humildemente vos pedimos.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Oremos',
        text: `V. Rogai por nós, bem-aventurado Santo Antônio.
R. Para que sejamos dignos das promessas de Cristo.

Ó Deus, nós vos suplicamos que alegre a vossa Igreja a comemoração votiva de Santo Antônio, vosso confessor, para que, fortalecida sempre com os auxílios espirituais, mereça gozar as alegrias eternas. Por Cristo, Senhor nosso. Amém.`,
      },
    ],
  },
  'our-lady-of-mount-carmel': {
    source: `A oração é ${RACCOLTA.charAt(0).toLowerCase()}${RACCOLTA.slice(1)} O Flos Carmeli é o antigo hino da Ordem do Carmo, traduzido do latim.`,
    before: [
      { prayer: 'nossa-senhora-do-carmo' },
      { text: 'Três Ave-Marias e um Glória ao Pai.' },
    ],
    after: [
      {
        title: 'Flos Carmeli',
        text: `Flor do Carmelo,
videira florida,
esplendor do céu,
Virgem Mãe, sem igual.

Mãe bondosa,
sempre virgem,
aos filhos do Carmo
dai a vossa graça,
Estrela do mar.`,
      },
      {
        text: `V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo.`,
      },
    ],
  },
  assumption: {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Hino',
        text: `Ó gloriosa entre as virgens,
sublime acima das estrelas,
com o leite do vosso seio
nutris, pequenino, quem vos criou.

O que Eva triste nos tirou
vós nos dais pelo vosso Filho;
para que os aflitos entrem no céu,
abris as portas da eternidade.

Vós sois a porta do grande Rei
e o palácio brilhante da luz;
a vida que nos veio pela Virgem,
povos remidos, aclamai.

Jesus, a vós seja a glória,
que nascestes da Virgem Maria,
com o Pai e o Espírito Santo,
pelos séculos sem fim. Amém.`,
      },
    ],
    days: [
      assumptionDay(
        'Maria se preparou para bem morrer',
        'Consideremos que Maria foi gloriosa na hora da morte porque em vida se havia preparado para bem morrer, com o desejo ardentíssimo de ver a Deus e de estar unida ao seu Filho, e com o mérito inigualável da sua perfeição. Pensando em como é diferente a nossa preparação, peçamos a ela:',
        [
          'Ó Virgem Santíssima, que, para vos preparar para uma santa morte, vivestes no contínuo desejo de ver a Deus, fazei que se afastem de nós os vãos desejos das coisas passageiras da terra.',
          'Ó Virgem Santíssima, que, para vos preparar para uma santa morte, suspirastes em vida por unir-vos para sempre ao vosso Filho Jesus, alcançai-nos viver fiéis a Jesus até a morte.',
          'Ó Virgem Santíssima, que, para morrer santamente, reunistes um tesouro inigualável de méritos e de virtudes, intercedei por nós, para que conheçamos que só a virtude e a graça do Senhor são o caminho que nos conduz à salvação.',
        ],
        'Louvemos Maria, tão cuidadosa em preparar uma santa morte, unidos ao primeiro dos nove coros dos anjos que a acompanharam na sua Assunção ao céu.',
      ),
      assumptionDay(
        'Maria foi assistida pelos apóstolos e por seu Filho Jesus',
        'Consideremos que Maria foi gloriosa na hora da morte porque, segundo os santos doutores, foi consolada não só pelos apóstolos e pelos santos, mas também por seu Filho Jesus Cristo. Contemplando a alegria que ela sentiu, encomendemo-nos a ela:',
        [
          'Ó Virgem gloriosa, que para vossa consolação merecestes morrer na presença dos apóstolos e dos santos, alcançai-nos entregar a alma assistidos pela vossa presença e pela dos nossos santos padroeiros.',
          'Ó Virgem gloriosa, que na hora da morte fostes consolada com a visão do vosso Filho Jesus, rogai para que também nós sejamos consolados naquela hora, recebendo Jesus no Santíssimo Viático.',
          'Ó Virgem gloriosa, que entregastes o espírito nos braços de Jesus, ajudai-nos a entregar também a nossa alma nos braços de Jesus, na vida e na morte, e a ter sempre pressa em fazer a sua santíssima vontade.',
        ],
        'Louvemos a glória de Maria, assistida na hora da morte pelos apóstolos e por seu Filho Jesus, unidos ao segundo coro dos anjos.',
      ),
      assumptionDay(
        'Maria morreu de amor',
        'Consideremos que Maria Santíssima foi gloriosa na morte porque entregou a alma por pura força do amor divino. Desejosos de ser também nós fortalecidos por esse santo fogo de amor, recorramos a ela:',
        [
          'Felicíssima Virgem Maria, que por puro efeito do vosso ardentíssimo amor de Deus deixastes a vida mortal, fazei que, segundo a vontade de Deus, se acenda em nós esta viva chama de amor.',
          'Felicíssima Virgem Maria, que, morrendo de puro amor divino, nos ensinastes qual deveria ser o nosso amor para com Deus, alcançai-nos nunca nos separarmos dele, nem na vida nem na morte.',
          'Felicíssima Virgem Maria, que, deixando a vida mortal por força do amor, revelastes o fogo que sempre ardeu no vosso coração, alcançai-nos ao menos uma centelha dele, para que nos arrependamos de verdade das nossas culpas.',
        ],
        'Exaltemos, com o terceiro coro dos anjos, a glória inefável de Maria, inflamada no amor do seu Deus.',
      ),
      assumptionDay(
        'Maria foi gloriosa no seu corpo depois da morte',
        'Consideremos que Maria foi gloriosa no seu corpo depois da morte, porque, ornado de maravilhoso esplendor e majestade, exalava um perfume de Paraíso, e à sua vista se realizaram inúmeros prodígios. Pensando nas nossas misérias, supliquemos a ela:',
        [
          'Ó Senhora puríssima, que pela vossa pureza virginal merecestes a glória de um corpo tão resplandecente e majestoso depois da morte, alcançai-nos força para afastar de nós todo espírito impuro.',
          'Ó Senhora puríssima, que por vossas raras virtudes espalhastes do vosso corpo os perfumes do Paraíso, fazei que a nossa vida edifique o próximo e que nunca mais lhe sirvamos de escândalo com maus exemplos.',
          'Ó Senhora puríssima, à vista de cujo santo corpo foram curadas inúmeras doenças do corpo, intercedei por nós, para que sejamos curados de todas as doenças da alma.',
        ],
        'Alegremo-nos pela glória que Maria teve no seu santo corpo, unidos ao quarto coro dos anjos.',
      ),
      assumptionDay(
        'Maria foi gloriosa no seu corpo ressuscitado',
        'Consideremos que Maria foi gloriosa depois da morte porque, ressuscitado pelo poder do Altíssimo, o seu santo corpo recebeu logo os dons da claridade, da sutileza, da agilidade e da impassibilidade. Consolados pela grandeza da sua glória, invoquemo-la:',
        [
          'Ó Senhora excelsa, que fostes tão gloriosamente ressuscitada pelo vosso Deus, sede-nos propícia, para que, à vossa semelhança, também nós ressuscitemos no dia do juízo final.',
          'Ó Senhora excelsa, que fostes exaltada com a claridade e a sutileza do vosso corpo ressuscitado pelo exemplo e pela humildade da vossa vida mortal, intercedei para que se afaste de nós todo desprezo pelos outros e, vencida a estima desordenada de nós mesmos, nos adorne a santa humildade.',
          'Ó Senhora excelsa, pela agilidade e impassibilidade que tão gloriosa vos tornaram no vosso corpo ressuscitado, por causa da diligência espiritual e da grande paciência com que vivestes nesta terra, pedi para nós a coragem de mortificar com firmeza o nosso corpo e de refrear com paciência as suas inclinações desordenadas.',
        ],
        'Demos a Maria os louvores devidos e exaltemos, com o quinto coro dos anjos, a glória do seu santo corpo ressuscitado.',
      ),
      assumptionDay(
        'Maria foi levada ao céu',
        'Consideremos como Maria foi gloriosamente elevada ao céu, acompanhada por muitas legiões celestes e por almas libertadas do Purgatório pelos seus méritos. Aclamando o seu majestoso triunfo, apresentemos a ela as nossas súplicas:',
        [
          'Ó grande Rainha, que fostes elevada com tanta majestade ao reino da paz eterna, fazei que se afaste de nós todo pensamento terreno, e alcançai-nos manter o coração firme na contemplação dos bens imutáveis do Paraíso.',
          'Ó grande Rainha, que na vossa Assunção ao céu fostes acompanhada pelas hierarquias dos anjos, alcançai-nos força para repelir as ciladas dos nossos inimigos, e fazei que correspondamos às inspirações daquele Anjo que continuamente nos assiste e nos governa.',
          'Ó grande Rainha, pela glória que tivestes na vossa Assunção ao céu na companhia das almas libertadas do Purgatório pelos vossos méritos, fazei que sejamos livres da escravidão do pecado e mereçamos louvar-vos por toda a eternidade.',
        ],
        'Não cessemos de aclamar o triunfo de Maria e honremos, com o sexto coro dos anjos, a glória da sua Assunção ao céu.',
      ),
      assumptionDay(
        'Maria é Rainha do universo',
        'Consideremos que Maria é gloriosa no céu porque foi constituída Rainha do universo e recebe sem cessar os louvores da imensa multidão dos anjos e santos do Paraíso. Diante do seu trono, imploremos o seu socorro:',
        [
          'Ó soberana Rainha do universo, que pelo vosso incomparável mérito sois exaltada a tanta glória no céu, olhai com piedade para as nossas misérias e governai-nos com a bondade da vossa proteção.',
          'Ó soberana Rainha do universo, que continuamente recebeis a veneração e as homenagens de toda a corte celeste, aceitai, nós vos suplicamos, as nossas invocações, e fazei que vos sejam oferecidas com a reverência que convém à vossa dignidade e grandeza.',
          'Ó soberana Rainha do universo, pela glória que vos vem do alto lugar que ocupais no céu, dignai-vos contar-nos entre os vossos servos, e alcançai-nos a prontidão em guardar fielmente os mandamentos do nosso Deus e Senhor.',
        ],
        'Tomemos parte na alegria dos anjos ao exaltar Maria e alegremo-nos com o sétimo coro, porque a reconhecemos elevada à glória de Rainha do universo.',
      ),
      assumptionDay(
        'Maria foi coroada no céu',
        'Consideremos que Maria é gloriosa no céu pela coroa real que recebeu do seu divino Filho e pelo amplo conhecimento que tem das coisas mais altas e escondidas, passadas, presentes e futuras. Cheios de veneração por esta grande Rainha, recorramos a ela:',
        [
          'Rainha incomparável, que no céu fostes coroada pelo vosso divino Filho com preciosíssimo diadema, fazei-nos participar das vossas raras virtudes, e alcançai-nos que, purificados os nossos sentimentos, sejamos dignos de ser coroados convosco no Paraíso.',
          'Rainha incomparável, por aquele amplo conhecimento que vos foi concedido de todas as coisas do céu e da terra, alcançai, para vossa glória, o perdão das nossas iniquidades passadas, e não permitais que voltemos a desagradar-vos com a liberdade da nossa língua e dos nossos sentimentos.',
          'Rainha incomparável, que desejais puros os homens, para que sejam dignos do vosso Deus, alcançai-nos o perdão dos nossos pecados e ajudai-nos, para que os nossos olhares, gestos e ações agradem todos à sua divina Majestade.',
        ],
        'Purifiquemos o nosso coração para louvar dignamente Maria e unamos ao júbilo do oitavo coro dos anjos as nossas humildes demonstrações de afeto.',
      ),
      assumptionDay(
        'Maria nos protege do céu',
        'Consideremos que Maria é gloriosa no céu pela proteção que dá aos homens e porque com grande solicitude pode socorrê-los em suas necessidades. Animados de viva fé, por ter como protetora no céu a própria Mãe do nosso Deus, supliquemos a ela de todo o coração:',
        [
          'Maria, nossa poderosíssima protetora, cuja glória no céu é ser advogada dos homens, tirai-nos das mãos do inimigo infernal e colocai-nos nos braços do nosso Deus e Criador.',
          'Maria, nossa poderosíssima protetora, que, sendo no céu advogada dos homens, desejais que todos cheguem à salvação, fazei que não desesperemos ao pensar nas nossas passadas recaídas no pecado.',
          'Maria, nossa poderosíssima protetora, que, para exercer o vosso ofício, gostais de ser continuamente invocada pelos homens, alcançai-nos espírito de verdadeira devoção, e fazei que vos invoquemos em todo o tempo da vida, sobretudo na hora tremenda da nossa morte.',
        ],
        'Celebremos com todo o coração as glórias de Maria e, consolados por tê-la no céu como nossa advogada, unamo-nos ao nono coro dos anjos para louvá-la.',
      ),
    ],
    after: [
      { prayer: 'ladainha-de-nossa-senhora' },
      {
        title: 'Oremos',
        text: `V. Foi exaltada a Santa Mãe de Deus.
R. Acima dos coros dos anjos, no reino celeste.

Perdoai, Senhor, nós vos pedimos, as faltas dos vossos servos, para que nós, que não podemos agradar-vos por nossas próprias obras, sejamos salvos pela intercessão da Mãe do vosso Filho, nosso Senhor.`,
      },
      FOR_THE_POPE,
    ],
  },
  'saint-michael': {
    source: `As saudações são da Coroa Angélica, ou Rosário de São Miguel, aqui com um dos nove coros dos anjos em cada dia. ${RACCOLTA}`,
    before: [
      {
        text: `V. Vinde, ó Deus, em meu auxílio.
R. Senhor, apressai-vos em socorrer-me.
Glória ao Pai.`,
      },
    ],
    days: [
      ['Com os serafins', 'do coro celeste dos serafins, o Senhor nos torne dignos da chama da perfeita caridade.'],
      ['Com os querubins', 'do coro celeste dos querubins, o Senhor nos dê a graça de deixar o caminho do pecado e correr no da perfeição cristã.'],
      ['Com os tronos', 'do sagrado coro dos tronos, o Senhor infunda em nossos corações um espírito de verdadeira e sincera humildade.'],
      ['Com as dominações', 'do coro celeste das dominações, o Senhor nos dê a graça de dominar os nossos sentidos e corrigir as nossas más paixões.'],
      ['Com as potestades', 'do coro celeste das potestades, o Senhor se digne proteger as nossas almas das ciladas e tentações do demônio.'],
      ['Com as virtudes', 'do coro das admiráveis virtudes celestes, o Senhor não permita que caiamos nas tentações, mas nos livre do mal.'],
      ['Com os principados', 'do coro celeste dos principados, o Senhor encha as nossas almas do espírito de verdadeira e sincera obediência.'],
      ['Com os arcanjos', 'do coro celeste dos arcanjos, o Senhor nos conceda o dom da perseverança na fé e nas boas obras, para podermos alcançar a glória do Paraíso.'],
      ['Com todos os anjos', 'do coro celeste de todos os anjos, o Senhor se digne conceder que eles nos guardem nesta vida mortal e nos conduzam depois à glória eterna do céu.'],
    ].map(([title, text]) => ({
      title,
      text: `Um Pai-Nosso e três Ave-Marias.\n\nPela intercessão de São Miguel e ${text} Amém.`,
    })),
    after: [
      {
        text: 'Quatro Pai-Nossos: a São Miguel, a São Gabriel, a São Rafael e ao nosso Anjo da Guarda.',
      },
      {
        title: 'Antífona',
        text: `Gloriosíssimo São Miguel, chefe e príncipe dos exércitos celestes, guarda das almas, vencedor dos espíritos rebeldes, familiar da casa de Deus e, depois de Jesus Cristo, nosso admirável guia, de excelência e virtude sobre-humanas, dignai-vos livrar de todo mal a todos nós, que a vós recorremos com confiança, e fazei, pela vossa incomparável proteção, que cada dia progridamos em servir fielmente ao nosso Deus.`,
      },
      {
        title: 'Oremos',
        text: `V. Rogai por nós, São Miguel, príncipe da Igreja de Jesus Cristo.
R. Para que sejamos dignos das suas promessas.

Deus eterno e todo-poderoso, que, por um prodígio de bondade e misericórdia, para a salvação de todos os homens, escolhestes o gloriosíssimo Arcanjo São Miguel para príncipe da vossa Igreja, tornai-nos dignos, nós vos pedimos, de ser livres de todos os nossos inimigos pela sua benéfica proteção, para que na nossa morte nenhum deles nos perturbe, mas nos seja dado ser por ele introduzidos na presença da vossa excelsa e divina Majestade. Pelos méritos de Jesus Cristo, nosso Senhor. Amém.`,
      },
      { prayer: 'sao-miguel-arcanjo' },
    ],
  },
  'saint-therese': {
    source:
      'A novena dos 24 Glórias, também chamada novena das rosas, foi difundida pelo padre Putigan, jesuíta, a partir de 1925. É uma devoção popular. A oração final é do Missal Romano de 1962, traduzida do latim para este app.',
    before: [
      {
        title: 'Oração',
        text: `Santíssima Trindade, Pai, Filho e Espírito Santo, eu vos agradeço todos os favores e todas as graças com que enriquecestes a alma da vossa serva Santa Teresa do Menino Jesus durante os 24 anos que passou na terra. Pelos méritos de tão querida santa, concedei-me a graça que ardentemente vos peço, se for conforme à vossa santíssima vontade e para a salvação da minha alma.`,
      },
      {
        text: 'Vinte e quatro vezes o Glória ao Pai, acrescentando a cada um: Santa Teresinha do Menino Jesus, rogai por nós.',
      },
    ],
    after: [
      {
        title: 'Oremos',
        text: `Senhor, que dissestes: “Se não vos tornardes como crianças, não entrareis no reino dos céus”, concedei-nos, nós vos pedimos, seguir de tal modo os passos da virgem Santa Teresa na humildade e na simplicidade de coração, que alcancemos a recompensa eterna. Vós que viveis e reinais pelos séculos dos séculos. Amém.`,
      },
    ],
  },
  'guardian-angel': {
    source:
      'O Santo Anjo tem indulgência da Santa Sé desde 1795. A segunda oração é de um livro de orações italiano de 1918, e a última, do Missal Romano, da memória dos Santos Anjos da Guarda.',
    before: [{ prayer: 'anjo-da-guarda' }, { prayer: 'meu-anjo-da-guarda' }],
    after: [{ text: PRAYERS }, { prayer: 'santos-anjos-da-guarda' }],
  },
  'our-lady-of-aparecida': {
    source:
      'A consagração é a que o Papa Francisco rezou no Santuário de Aparecida em 24 de julho de 2013, publicada pela Santa Sé.',
    before: [{ prayer: 'consagracao-aparecida' }, { text: THREE_HAIL_MARYS }],
    after: [
      { prayer: 'salve-rainha' },
      {
        text: `V. Nossa Senhora da Conceição Aparecida.
R. Rogai por nós.`,
      },
    ],
  },
  'immaculate-conception': {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Oração preparatória',
        text: `Virgem puríssima, concebida sem pecado e desde aquele primeiro instante toda bela e sem mancha, gloriosa Maria, cheia de graça, Mãe do meu Deus, Rainha dos anjos e dos homens, eu humildemente vos venero como Mãe do meu Salvador, que, sendo Deus, me ensinou com a sua estima, com o seu respeito e com a sua submissão a vós quais honras e homenagens eu devo prestar-vos. Dignai-vos, eu vos peço, receber esta novena que vos consagro. Vós sois o refúgio seguro dos pecadores penitentes; tenho, pois, razão de recorrer a vós. Sois Mãe de misericórdia; não podereis deixar de vos enternecer com as minhas misérias. Sois, depois de Jesus Cristo, toda a minha esperança; não podereis deixar de acolher a terna confiança que tenho em vós. Tornai-me digno de me chamar vosso filho, para que eu possa dizer-vos com confiança: mostrai que sois Mãe.

Nove Ave-Marias e um Glória ao Pai.`,
      },
    ],
    days: [
      'Eis-me aos vossos santíssimos pés, ó Virgem Imaculada. Alegro-me imensamente convosco, porque desde a eternidade fostes escolhida para Mãe do Verbo eterno e preservada da culpa original. Agradeço e bendigo à Santíssima Trindade, que vos enriqueceu com estes privilégios na vossa Conceição, e vos suplico humildemente que me alcanceis a graça de vencer os tristes efeitos que o pecado original produziu em mim. Fazei que eu os supere e nunca deixe de amar o meu Deus.',
      'Ó Maria, lírio imaculado de pureza, congratulo-me convosco, porque desde o primeiro instante da vossa Conceição fostes cheia de graça e recebestes o uso perfeito da razão. Agradeço e adoro a Santíssima Trindade, que vos deu dons tão sublimes, e me confundo diante de vós, ao ver-me tão pobre de graça. Vós, que tão plenamente fostes cheia da graça celeste, reparti-a com a minha alma e fazei-me participar dos tesouros da vossa Imaculada Conceição.',
      'Ó Maria, mística rosa de pureza, alegro-me convosco, porque na vossa Imaculada Conceição triunfastes gloriosamente da serpente infernal e fostes concebida sem mancha de pecado original. Agradeço e louvo de todo o coração a Santíssima Trindade, que vos concedeu tal privilégio, e vos suplico que me alcanceis coragem para vencer toda cilada do inimigo infernal e não manchar com o pecado a minha alma. Ajudai-me sempre e fazei que, com a vossa proteção, eu triunfe dos inimigos da minha salvação eterna.',
      'Ó Maria, Virgem Imaculada, espelho de pureza, alegro-me sumamente ao ver que, desde a vossa Conceição, foram infundidas em vós as mais sublimes e perfeitas virtudes, com todos os dons do Espírito Santo. Agradeço e louvo a Santíssima Trindade, que vos favoreceu com estes privilégios, e vos suplico, ó Mãe bondosa, que me alcanceis a prática das virtudes e me torneis assim digno de receber os dons e a graça do Espírito Santo.',
      'Ó Maria, lua resplandecente de pureza, congratulo-me convosco, porque o mistério da vossa Imaculada Conceição foi o princípio da salvação de todo o gênero humano e a alegria do mundo inteiro. Agradeço e bendigo à Santíssima Trindade, que assim engrandeceu e glorificou a vossa pessoa, e vos suplico que me alcanceis a graça de aproveitar a Paixão e Morte do vosso Jesus, para que não seja inútil para mim o sangue derramado na cruz. Fazei que eu viva santamente e me salve.',
      'Ó Maria Imaculada, estrela resplandecente de pureza, alegro-me convosco, porque a vossa Imaculada Conceição trouxe grandíssima alegria a todos os anjos do Paraíso. Agradeço e bendigo à Santíssima Trindade, que vos enriqueceu com tão belo privilégio. Fazei que um dia eu tome parte nesta alegria e possa, na companhia dos anjos, louvar-vos e bendizer-vos eternamente.',
      'Ó Maria Imaculada, aurora nascente de pureza, alegro-me convosco e admiro que, no próprio instante da vossa Conceição, tenhais sido confirmada em graça e livre de todo pecado. Agradeço e exalto a Santíssima Trindade, que só a vós distinguiu com este particular privilégio. Alcançai-me, ó Virgem santa, total e contínua aversão ao pecado, acima de todo outro mal, e fazei que eu antes morra do que volte a cometê-lo.',
      'Ó Virgem Maria, sol sem mancha, congratulo-me convosco e me alegro, porque na vossa Conceição Deus vos deu uma graça maior e mais abundante do que a de todos os anjos e santos no auge dos seus méritos. Agradeço e admiro a suma bondade da Santíssima Trindade, que vos concedeu este privilégio. Fazei que eu corresponda à graça divina e nunca abuse dela; mudai o meu coração e fazei que desde agora comece a minha conversão.',
      'Ó Maria, Virgem Imaculada e Mãe, luz viva de santidade e modelo de pureza, apenas concebida adorastes profundamente a Deus e lhe destes graças, porque por meio de vós, desfeita a antiga maldição, vinha a plena bênção sobre os filhos de Adão. Fazei que esta bênção acenda no meu coração o amor a Deus. Inflamai-o, para que eu ame constantemente o Senhor na terra e depois goze dele eternamente no Paraíso, onde possa agradecer-lhe com mais ardor os singulares privilégios que vos concedeu e alegrar-me por vos ver coroada de tanta glória.',
    ].map((text) => ({ text })),
    after: [
      {
        title: 'Tota pulchra',
        text: `V. Sois toda bela, ó Maria.
R. Sois toda bela, ó Maria.
V. E a mancha original não está em vós.
R. E a mancha original não está em vós.
V. Vós sois a glória de Jerusalém.
R. Vós, a alegria de Israel.
V. Vós, a honra do nosso povo.
R. Vós, a advogada dos pecadores.
V. Ó Maria.
R. Ó Maria.
V. Virgem prudentíssima.
R. Mãe clementíssima.
V. Rogai por nós.
R. Intercedei por nós a nosso Senhor Jesus Cristo.`,
      },
      {
        title: 'Oremos',
        text: `V. Na vossa Conceição, ó Virgem, fostes imaculada.
R. Rogai por nós ao Pai, cujo Filho destes à luz.

Ó Deus, que pela Imaculada Conceição da Virgem preparastes ao vosso Filho uma digna morada, nós vos pedimos que, assim como, pela morte do mesmo vosso Filho, que previstes, a preservastes de toda mancha, nos concedais também a nós, purificados pela sua intercessão, chegar até vós.`,
      },
      FOR_THE_POPE,
    ],
  },
  christmas: {
    source:
      'As antífonas de cada dia são da liturgia do Advento, com as sete antífonas do Ó nos dias 17 a 23 de dezembro, traduzidas do latim para este app. As invocações e a oração final são da devoção à Sagrada Infância que está na Raccolta, a coleção oficial de orações com indulgência da Santa Sé.',
    before: [
      {
        text: `V. O Rei que há de vir, o Senhor.
R. Vinde, adoremos.`,
      },
    ],
    days: [
      ['Orvalhai, ó céus', 'Orvalhai, ó céus, do alto, e as nuvens chovam o Justo; abra-se a terra e germine o Salvador.'],
      ['Ó Sabedoria', 'Ó Sabedoria, que saístes da boca do Altíssimo, que alcançais de uma extremidade à outra e tudo dispondes com força e suavidade: vinde ensinar-nos o caminho da prudência.'],
      ['Ó Adonai', 'Ó Adonai, guia da casa de Israel, que aparecestes a Moisés na chama da sarça ardente e lhe destes a lei no Sinai: vinde resgatar-nos com o poder do vosso braço.'],
      ['Ó Raiz de Jessé', 'Ó Raiz de Jessé, que estais como um sinal para os povos, diante de quem os reis se calarão e a quem as nações hão de invocar: vinde libertar-nos, não tardeis mais.'],
      ['Ó Chave de Davi', 'Ó Chave de Davi e cetro da casa de Israel, que abris e ninguém fecha, fechais e ninguém abre: vinde e tirai da prisão o cativo que está sentado nas trevas e na sombra da morte.'],
      ['Ó Oriente', 'Ó Oriente, esplendor da luz eterna e sol da justiça: vinde e iluminai os que estão sentados nas trevas e na sombra da morte.'],
      ['Ó Rei das nações', 'Ó Rei das nações, por elas desejado, pedra angular que de dois povos fazeis um só: vinde e salvai o homem, que formastes do barro.'],
      ['Ó Emanuel', 'Ó Emanuel, nosso rei e legislador, esperança das nações e seu Salvador: vinde salvar-nos, Senhor nosso Deus.'],
      ['Hoje sabereis', 'Hoje sabereis que o Senhor virá e nos salvará, e amanhã vereis a sua glória.'],
    ].map(([title, text]) => ({ title, text })),
    after: [
      { prayer: 'magnificat' },
      {
        title: 'Ao Menino Jesus',
        text: `Menino Jesus dulcíssimo, que para nossa salvação descestes do seio do Pai e, concebido do Espírito Santo, não desprezastes o seio da Virgem; ó Verbo que, feito carne, tomastes a forma de servo, tende piedade de nós. Ave-Maria.

Menino Jesus dulcíssimo, que por meio da Virgem, vossa Mãe, visitastes Isabel, enchestes do Espírito Santo o vosso precursor João Batista e o santificastes no seio materno, tende piedade de nós. Ave-Maria.

Menino Jesus dulcíssimo, que por nove meses ficastes encerrado no seio da Virgem Maria, esperado por ela e por São José com ardentíssimo desejo, e fostes oferecido a Deus Pai pela salvação do mundo, tende piedade de nós. Ave-Maria.`,
      },
      {
        title: 'Oremos',
        text: `Deus eterno e todo-poderoso, Senhor do céu e da terra, que vos revelais aos pequeninos, concedei-nos, nós vos pedimos, que, venerando com a honra devida os santos mistérios do vosso Filho, o Menino Jesus, e imitando-os fielmente, cheguemos ao reino dos céus prometido aos pequeninos. Pelo mesmo Cristo, Senhor nosso. Amém.`,
      },
    ],
  },
};
