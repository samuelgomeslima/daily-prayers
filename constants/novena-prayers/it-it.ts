import type { NovenaPart, NovenaText } from './types';

const PRAYERS = 'Padre nostro, Ave Maria e Gloria al Padre.';
const RACCOLTA =
  'Dalla Raccolta di orazioni e pie opere, la raccolta ufficiale delle preghiere con indulgenza della Santa Sede (Roma, 1886).';
const THREE_HAIL_MARYS = 'Tre Ave Maria.';

const FOR_THE_POPE: NovenaPart = {
  title: 'Per il Papa e per la Chiesa',
  text: `O Dio, pastore e guida di tutti i fedeli, guardate con bontà il vostro servo, il Papa, che avete voluto a capo della vostra Chiesa come pastore; concedetegli, ve ne preghiamo, di giovare con la parola e con l’esempio a coloro a cui presiede, perché giunga alla vita eterna insieme al gregge a lui affidato.

O Dio, nostro rifugio e nostra forza, autore della pietà, ascoltate le devote preghiere della vostra Chiesa, e fate che otteniamo davvero ciò che chiediamo con fede. Per Cristo nostro Signore. Amen.`,
};

const assumptionDay = (title: string, meditation: string, prayers: string[], praise: string) => ({
  title,
  text: [meditation, ...prayers.map((prayer) => `${prayer} ${THREE_HAIL_MARYS}`), praise].join(
    '\n\n',
  ),
});

const sevenSorrows = [
  `1. O Sposo purissimo di Maria Santissima, glorioso San Giuseppe, siccome fu grande il travaglio e l’angustia del vostro cuore nella perplessità di abbandonare la vostra illibatissima Sposa, così fu inesplicabile l’allegrezza quando dall’Angelo vi fu rivelato il mistero sovrano dell’Incarnazione.

Per questo vostro dolore e per questa vostra allegrezza vi preghiamo di consolare ora e negli estremi dolori l’anima nostra con l’allegrezza di una buona vita e di una santa morte somigliante alla vostra, in mezzo a Gesù e a Maria.`,
  `2. O felicissimo Patriarca, glorioso San Giuseppe, che trascelto foste all’ufficio di padre putativo del Verbo umanato, il dolore che sentiste nel veder nascere con tanta povertà il Bambino Gesù vi si cambiò subito in giubilo celeste nell’udire l’armonia angelica e nel vedere le glorie di quella risplendentissima notte.

Per questo vostro dolore e per questa vostra allegrezza vi supplichiamo di impetrarci che, dopo il cammino di questa vita, ce ne passiamo ad udire le lodi angeliche e a godere gli splendori della celeste gloria.`,
  `3. O esecutore obbedientissimo delle divine leggi, glorioso San Giuseppe, il Sangue preziosissimo che sparse nella circoncisione il Bambino Redentore vi trafisse il cuore, ma il nome di Gesù ve lo ravvivò, riempiendolo di contento.

Per questo vostro dolore e per questa vostra allegrezza otteneteci che, tolto da noi ogni vizio in vita, col nome santissimo di Gesù nel cuore e nella bocca giubilando spiriamo.`,
  `4. O fedelissimo Santo, che a parte foste dei misteri della nostra Redenzione, glorioso San Giuseppe, se la profezia di Simeone di ciò che Gesù e Maria erano per patire vi cagionò spasimo di morte, vi ricolmò ancora di un beato godimento per la salute e gloriosa risurrezione, che insieme predisse dover seguire, di innumerabili anime.

Per questo vostro dolore e per questa vostra allegrezza impetrateci che noi siamo nel numero di quelli che, per i meriti di Gesù e ad intercessione della Vergine Madre, hanno da risorgere gloriosamente.`,
  `5. O vigilantissimo Custode, familiare intrinseco dell’incarnato Figliuolo di Dio, glorioso San Giuseppe, quanto penaste nel sostentare e servire il Figlio dell’Altissimo, particolarmente nella fuga che doveste fare in Egitto; ma quanto ancora gioiste avendo sempre con voi lo stesso Dio, e vedendo cadere a terra gl’idoli degli Egiziani.

Per questo vostro dolore e per questa vostra allegrezza impetrateci che, tenendo da noi lontano il tiranno infernale, specialmente con la fuga delle occasioni pericolose, cada dal nostro cuore ogni idolo di affetto terreno; e, tutti impiegati nel servire a Gesù e a Maria, per loro solamente da noi si viva e felicemente si muoia.`,
  `6. O Angelo della terra, glorioso San Giuseppe, che ai vostri cenni ammiraste soggetto il Re del Cielo, se la consolazione vostra nel ricondurlo dall’Egitto s’intorbidò col timore di Archelao, assicurato nondimeno dall’Angelo, lieto con Gesù e Maria dimoraste in Nazaret.

Per questo vostro dolore e per questa vostra allegrezza impetrateci che, da timori nocivi sgombrato il nostro cuore, godiamo pace di coscienza, e sicuri viviamo con Gesù e Maria, e fra loro ancora moriamo.`,
  `7. O esemplare di ogni santità, glorioso San Giuseppe, smarrito che aveste senza vostra colpa il fanciullo Gesù, per maggior dolore tre giorni lo cercaste, finché con sommo giubilo godeste della vostra Vita, ritrovata nel tempio fra i dottori.

Per questo vostro dolore e per questa vostra allegrezza vi supplichiamo, col cuore sulle labbra, ad interporvi, onde non ci avvenga mai di perdere con colpa grave Gesù; ma se per somma disgrazia lo perdessimo, fate che tanto con indefesso dolore lo ricerchiamo, finché favorevole lo ritroviamo, particolarmente nella nostra morte, per passare a goderlo in Cielo, ed ivi con voi in eterno cantare le sue divine misericordie.`,
]
  .map((prayer) => `${prayer}\n\n${PRAYERS}`)
  .join('\n\n');

export const novenasInItalian: Record<string, NovenaText> = {
  'saint-joseph': {
    source: `I sette dolori e le sette allegrezze di San Giuseppe, che la Santa Sede raccomandò per i giorni di questa novena. ${RACCOLTA}`,
    before: [{ title: 'I sette dolori e le sette allegrezze di San Giuseppe', text: sevenSorrows }],
    after: [
      {
        title: 'Preghiamo',
        text: `V. Pregate per noi, San Giuseppe.
R. Perché siamo resi degni delle promesse di Cristo.

O Dio, che con ineffabile provvidenza vi siete degnato di scegliere il beato Giuseppe a sposo della vostra santissima Madre, concedeteci, ve ne preghiamo, che meritiamo di avere intercessore in cielo colui che veneriamo protettore in terra. Voi che vivete e regnate nei secoli dei secoli. Amen.`,
      },
      { prayer: 'lembrai-vos-sao-jose' },
    ],
  },
  'holy-spirit': {
    source:
      'L’inno e la preghiera sono della liturgia di Pentecoste. I sette Gloria, per chiedere i sette doni, sono nella Raccolta, la raccolta ufficiale delle preghiere con indulgenza della Santa Sede. Leone XIII chiese questa novena a tutta la Chiesa nel 1897.',
    before: [
      {
        title: 'Vieni, o Spirito creatore',
        text: `Vieni, o Spirito creatore,
visita le nostre menti,
riempi della tua grazia
i cuori che hai creato.

O dolce consolatore,
dono del Padre altissimo,
acqua viva, fuoco, amore,
santo crisma dell’anima.

Dito della mano di Dio,
promesso dal Salvatore,
irradia i tuoi sette doni,
suscita in noi la parola.

Sii luce all’intelletto,
fiamma ardente nel cuore;
sana le nostre ferite
col balsamo del tuo amore.

Difendici dal nemico,
reca in dono la pace,
la tua guida invincibile
ci preservi dal male.

Luce d’eterna sapienza,
svelaci il grande mistero
di Dio Padre e del Figlio
uniti in un solo Amore. Amen.`,
      },
      {
        title: 'Per i sette doni',
        text: 'Sette volte il Gloria al Padre, per chiedere i doni della sapienza, dell’intelletto, del consiglio, della fortezza, della scienza, della pietà e del timore di Dio.',
      },
    ],
    after: [{ prayer: 'vem-espirito-santo' }],
  },
  'sacred-heart': {
    source: RACCOLTA,
    before: [
      {
        title: 'Preghiera al Sacro Cuore',
        text: `O Divin Cuore del mio Gesù, io vi adoro con tutte le potenze dell’anima mia, e ve le consacro per sempre, coi miei pensieri, parole, opere e tutto me stesso. Io intendo rendervi atti di adorazione, di amore e di gloria simili, in quanto mi è possibile, a quelli che voi rendete al Padre Eterno. Siate, ve ne supplico, il riparatore dei miei falli, il protettore della mia vita, il mio rifugio ed asilo nell’ora della morte. Concedetemi, per i gemiti e le amarezze nelle quali foste immerso per me in tutto il corso della vostra vita mortale, una vera contrizione dei miei peccati, il disprezzo delle cose terrene, un ardente desiderio della gloria eterna, una totale confidenza negl’infiniti vostri meriti e la perseveranza finale nella vostra grazia.

O Cuore di Gesù, tutto amore, io vi porgo queste umili preghiere per me e per tutti quelli che si uniscono in ispirito con me per adorarvi. Degnatevi, per la vostra bontà infinita, di riceverle ed esaudirle, soprattutto per colui che primo tra noi finirà questa vita mortale. Cuore dolcissimo del mio Salvatore, versate su di lui, nel mezzo delle agonie della morte, le vostre consolazioni interiori; ricevetelo nelle vostre sacre piaghe; purificatelo da ogni lordura in quella fornace di amore, affinché gli concediate l’ingresso alla vostra gloria, nella quale divenga intercessore presso di voi per tutti coloro che dimorano ancora in questo esilio.

Cuore santissimo del mio amabilissimo Gesù, io intendo rinnovare ed offrirvi questi atti di adorazione e queste preghiere, per me miserabile peccatore e per tutti gli associati alla vostra adorazione, in tutti i momenti che io respiro, sino all’ultimo punto della mia vita. Io vi raccomando, o mio Gesù, la santa Chiesa, vostra diletta Sposa e nostra vera Madre, le anime che esercitano la giustizia e tutti i poveri peccatori, gli afflitti, gli agonizzanti e tutti gli uomini; e non permettete che il Sangue per loro versato divenga loro inutile. Degnatevi finalmente di accogliere queste mie povere orazioni in sollievo delle anime del Purgatorio.`,
      },
      {
        title: 'Al Cuore di Maria',
        text: `Cuore amabilissimo di Maria, che tra i cuori delle creature tutte siete il più puro ed il più acceso di amore verso quello di Gesù, ed insieme il più misericordioso verso noi poveri peccatori, otteneteci le grazie che noi vi domandiamo dal Cuore di Gesù nostro Redentore. Amen.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Preghiamo',
        text: `V. Cuore di Gesù, ardente di amore per noi.
R. Infiammate il nostro cuore di amore per voi.

Concedete, o Dio onnipotente, che noi, che ci gloriamo nel santissimo Cuore del vostro diletto Figlio e ricordiamo i principali benefici del suo amore per noi, ci rallegriamo della sua opera e dei suoi frutti. Per lo stesso Cristo nostro Signore. Amen.`,
      },
    ],
  },
  'saint-anthony': {
    source:
      'Il responsorio di Sant’Antonio e la sua orazione sono nella Raccolta, la raccolta ufficiale delle preghiere con indulgenza della Santa Sede, in latino (Roma, 1886). La supplica è dell’edizione del 1910, tradotta dall’inglese per questa app.',
    before: [
      {
        title: 'Responsorio di Sant’Antonio',
        text: `Se cerchi i miracoli,
ecco messi in fuga la morte,
l’errore, le calamità e il demonio;
ecco gli ammalati divenir sani.

Il mare si calma,
le catene si spezzano;
i giovani e i vecchi
chiedono e ritrovano
la sanità e le cose perdute.

S’allontanano i pericoli,
scompaiono le necessità:
lo attesti chi ha sperimentato
la protezione del Santo di Padova.

Il mare si calma...

Gloria al Padre e al Figlio e allo Spirito Santo.

Il mare si calma...`,
      },
      {
        title: 'Supplica',
        text: `A voi ricorriamo, potentissimo Sant’Antonio, nel cui petto arse un sublime fuoco di carità verso Dio e verso i poveri. A voi, che foste degno di tenere fra le braccia il Bambino Gesù, che volle nascere povero, a voi ci rivolgiamo pieni di fiducia, perché preghiate il buon Gesù di avere compassione di noi nelle nostre grandi tribolazioni. Otteneteci la grazia che umilmente vi chiediamo.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Preghiamo',
        text: `V. Pregate per noi, beato Antonio.
R. Perché siamo resi degni delle promesse di Cristo.

O Dio, rallegri la vostra Chiesa la devota commemorazione del beato Antonio, vostro confessore, perché sia sempre munita di aiuti spirituali e meriti di godere le gioie eterne. Per Cristo nostro Signore. Amen.`,
      },
    ],
  },
  'our-lady-of-mount-carmel': {
    source: `${RACCOLTA} Il Flos Carmeli è l’antico inno dell’Ordine del Carmelo, tradotto dal latino.`,
    before: [{ prayer: 'nossa-senhora-do-carmo' }, { text: 'Tre Ave Maria e un Gloria al Padre.' }],
    after: [
      {
        title: 'Flos Carmeli',
        text: `Fiore del Carmelo,
vite fiorita,
splendore del cielo,
Vergine Madre, senza pari.

Madre mite,
sempre vergine,
ai figli del Carmelo
date i vostri favori,
Stella del mare.`,
      },
      {
        text: `V. Pregate per noi, santa Madre di Dio.
R. Perché siamo resi degni delle promesse di Cristo.`,
      },
    ],
  },
  assumption: {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Inno',
        text: `O gloriosa fra le vergini,
sublime sopra le stelle,
col latte del vostro seno
nutrite, bambino, chi vi creò.

Ciò che la triste Eva ci tolse
voi ce lo date col vostro Figlio;
perché gli afflitti entrino in cielo,
ne aprite le porte.

Voi siete la porta del grande Re
e la splendida reggia della luce;
la vita che ci viene dalla Vergine,
popoli redenti, acclamate.

Gesù, a voi sia gloria,
che siete nato dalla Vergine,
col Padre e con lo Spirito Santo,
nei secoli eterni. Amen.`,
      },
    ],
    days: [
      assumptionDay(
        'Maria si era preparata a ben morire',
        'Consideriamo che Maria in punto di morte fu gloriosa, perché in vita si era apparecchiata a ben morire, e ciò con una brama ardentissima di vedere Iddio e starsi unita al suo Figliuolo, e col merito inarrivabile di sua consumata perfezione; e, riflettendo quanto sia differente da quella di Maria la condotta nostra nell’apparecchiarci a morire, preghiamola così:',
        [
          'O Vergine Santissima, che per apparecchiarvi ad una santa morte viveste in continua brama della visione beatifica, fate che si tolgano da noi i vani desideri delle cose caduche della terra.',
          'O Vergine Santissima, che per apparecchiarvi ad una santa morte sospiraste in vita di unirvi per sempre col vostro Figliuolo Gesù, otteneteci che viviamo fedeli a Gesù fino alla morte.',
          'O Vergine Santissima, che a santamente morire vi procuraste un cumulo inarrivabile di meriti e di virtù, intercedeteci di conoscere che la sola virtù e la grazia del Signore è quella strada che ci conduce a salvamento.',
        ],
        'Facciamo plauso a Maria, che fu tanto sollecita di una santa morte, uniti al primo dei nove cori degli Angeli che l’accompagnarono nella sua Assunzione al Cielo.',
      ),
      assumptionDay(
        'Maria fu assistita dagli Apostoli e dal suo Figlio Gesù',
        'Consideriamo che Maria in punto di morte fu gloriosa, perché consolata, secondo i santi Dottori, non solo dagli Apostoli e dai Santi, ma ancora dal suo Figlio Gesù Cristo; e, contemplando l’esuberante giubilo che ella provò, a lei raccomandiamoci così:',
        [
          'O Vergine gloriosa, che per vostra consolazione meritaste di morire alla presenza degli Apostoli e dei Santi, impetrateci di spirare l’anima nostra assistiti dalla vostra presenza e da quella dei nostri santi avvocati.',
          'O Vergine gloriosa, che in punto di morte vi consolaste alla vista del vostro Figliuolo Gesù, pregate che ancor noi siamo consolati in quel punto, ricevendo Gesù nel Santissimo Viatico.',
          'O Vergine gloriosa, che depositaste lo spirito nelle braccia di Gesù, aiutateci, che depositiamo noi pure l’anima nelle braccia di Gesù in vita e in morte, e che siamo sempre solleciti di fare la sua santissima volontà.',
        ],
        'Magnifichiamo la gloria di Maria, assistita in punto di morte dagli Apostoli e dal suo Figlio Gesù, uniti al secondo coro degli Angeli.',
      ),
      assumptionDay(
        'Maria morì d’amore',
        'Consideriamo che Maria Santissima in morte fu gloriosa, perché spirò l’anima sua per effetto di un puro deliquio d’amore divino; e, vogliosi di essere ancor noi avvalorati da questo santo fuoco d’amore, a lei ricorriamo così:',
        [
          'Fortunatissima Vergine Maria, che per puro effetto di veementissimo amor di Dio abbandonaste la vita mortale, impegnatevi perché, secondo il volere di Dio, in noi si accenda questa viva fiamma d’amore.',
          'Fortunatissima Vergine Maria, che morendo di puro amor divino insegnaste quale esser dovrebbe l’affetto nostro verso Dio, impetrateci che da lui non ci stacchiamo giammai, né in vita né in morte.',
          'Fortunatissima Vergine Maria, che lasciando di vivere vita mortale per forza di un puro deliquio di amore rendeste palese quale fosse quel fuoco che sempre vi arse nel cuore, intercedeteci almeno una scintilla di esso, onde ci pentiamo veramente di nostre colpe.',
        ],
        'Esaltiamo col terzo coro degli Angeli la gloria inesplicabile di Maria, infiammata nell’amore del suo Dio.',
      ),
      assumptionDay(
        'Maria fu gloriosa nel suo corpo dopo la morte',
        'Consideriamo che Maria dopo morte fu gloriosa nel suo corpo, perché, adorno di meraviglioso splendore e maestà, tramandava una fragranza di Paradiso, e alla sua vista si operarono prodigi innumerabili; e, ripensando alle nostre miserie, supplichiamola così:',
        [
          'O illibatissima Signora, che per la verginale vostra purezza meritaste la gloria di essere tanto risplendente e maestosa nel vostro corpo dopo la morte, otteneteci forza di staccare da noi ogni spirito impuro.',
          'O illibatissima Signora, che per cagione di vostre rare virtù spandeste dal vostro corpo gli odorosi profumi di Paradiso, fate che la nostra vita sia di edificazione al prossimo, e che mai più serviamo di scandalo con i cattivi esempi.',
          'O illibatissima Signora, alla vista del cui sacro corpo furono guarite innumerabili infermità corporali, intercedeteci di guarire da tutte le infermità dell’anima.',
        ],
        'Giubiliamo per la gloria che ebbe Maria nel suo sacro corpo, uniti al quarto coro degli Angeli.',
      ),
      assumptionDay(
        'Maria fu gloriosa nel suo corpo risuscitato',
        'Consideriamo che Maria dopo la morte fu gloriosa, poiché, risuscitato per virtù dell’Altissimo, il sacro suo corpo acquistò subito le doti di chiarezza, sottigliezza, agilità ed impassibilità; e, consolati per l’eccellenza di tanta sua gloria, invochiamola così:',
        [
          'O eccelsa Signora, che dal vostro Dio foste tanto gloriosamente risuscitata, siateci propizia, perché a somiglianza vostra risuscitiamo ancor noi nel giorno del finale giudizio.',
          'O eccelsa Signora, che foste esaltata con la chiarezza e sottigliezza del vostro corpo risuscitato per cagione dell’esemplarità ed umiltà di vostra vita mortale, intercedete che si tolga da noi ogni sprezzante costume, e che, distrutta l’iniqua stima di noi stessi, subentri ad ornamento nostro la santa umiltà.',
          'O eccelsa Signora, per quella agilità ed impassibilità che vi rese tanto gloriosa nel vostro corpo risuscitato, a motivo della spirituale diligenza e pazienza grande con cui vi distingueste vivendo in questa terra, domandate per noi coraggio di mortificare da forti il nostro corpo e di reprimere pazientemente le disordinate sue inclinazioni.',
        ],
        'Tributiamo le dovute lodi a Maria, ed esaltiamo col quinto coro degli Angeli la gloria che riportò nel sacro suo corpo risuscitato.',
      ),
      assumptionDay(
        'Maria fu assunta al Cielo',
        'Consideriamo come Maria fu gloriosamente assunta al Cielo, corteggiata da molte legioni celesti e da anime tratte per suo merito dal Purgatorio; ed, applaudendo al maestoso suo trionfo, umiliamole le nostre suppliche con invocarla così:',
        [
          'O grande Regina, che foste assunta con tanta maestà al regno di eterna pace, fate che si tolga da noi ogni pensiero terreno, ed impetrateci di tener fermi i nostri cuori nella contemplazione degl’incommutabili beni del Paradiso.',
          'O grande Regina, che nella vostra Assunzione al Cielo foste corteggiata dalle angeliche gerarchie, otteneteci spirito di ribattere le insidie dei nostri nemici, e fate che corrispondiamo alle insinuazioni di quell’Angelo che continuamente ci assiste e ci governa.',
          'O grande Regina, per la gloria che aveste nella vostra Assunzione al Cielo dalla compagnia delle anime tratte per vostro merito dal Purgatorio, impegnatevi perché siamo liberati dalla schiavitù del peccato, e ci meritiamo di lodarvi per tutta l’eternità.',
        ],
        'Non cessiamo d’applaudire al maestosissimo trionfo di Maria, ed onoriamo col sesto coro degli Angeli la sua Assunzione al Cielo.',
      ),
      assumptionDay(
        'Maria è Regina dell’universo',
        'Consideriamo che Maria è gloriosa nel Cielo per essere costituita Regina dell’universo, e perché riceve un incessante tributo di lodi e riverenze dall’immensa moltitudine degli Angeli e Santi del Paradiso; ed, ossequiosi al trono della sua maestà, imploriamo il suo soccorso così:',
        [
          'O sovrana Regina dell’universo, che per l’incomparabile vostro merito siete esaltata a tanta gloria nel Cielo, riguardate pietosa le miserie nostre, e reggeteci col benigno influsso della vostra protezione.',
          'O sovrana Regina dell’universo, che continuamente accogliete la venerazione e gli omaggi di tutta la corte celeste, gradite, vi supplichiamo, d’essere da noi invocata, e fate che le invocazioni nostre vi siano offerte con quella riverenza che si conviene alla vostra dignità e grandezza.',
          'O sovrana Regina dell’universo, per quella gloria che a voi proviene dall’eminente posto che tenete nel Cielo, degnatevi d’ascriverci al numero dei vostri servi, ed impetrateci di essere pronti ad osservare fedelmente i comandamenti del nostro Dio e Signore.',
        ],
        'Entriamo a parte della consolazione che provano gli Angeli nell’esaltare Maria, ed esultiamo col settimo coro, perché la riconosciamo elevata alla gloria d’esser Regina dell’universo.',
      ),
      assumptionDay(
        'Maria fu coronata in Cielo',
        'Consideriamo che Maria è gloriosa nel Cielo per il reale diadema che ricevette dal suo divin Figliuolo, e per l’ampio conoscimento che ella ha delle cose più alte e recondite, passate, presenti e future; e, pieni di venerazione per questa grande Regina, a lei ricorriamo così:',
        [
          'Incomparabile Regina, che lassù nel Cielo foste coronata d’un reale diadema preziosissimo dal divin vostro Figliuolo, fateci partecipi delle vostre rare virtù, e impetrateci che, purificati i nostri sentimenti, siamo fatti degni di essere coronati con voi in Paradiso.',
          'Incomparabile Regina, per quell’ampio conoscimento a voi concesso delle cose tutte del Cielo e della terra, ottenete a gloria vostra il perdono delle iniquità nostre passate, e non permettete che più vi dispiacciamo con la libertà di nostra lingua e dei nostri sentimenti.',
          'Incomparabile Regina, che bramate puri e mondi gli uomini, onde siano fatti degni del vostro Dio, otteneteci perdono dei nostri peccati ed aiutateci, perché gli sguardi, i gesti e le azioni nostre siano tutte di gradimento a sua divina Maestà.',
        ],
        'Purifichiamo il nostro cuore per lodare degnamente Maria, ed aggiungiamo le umili nostre dimostrazioni d’affetto al giubilo dell’ottavo coro degli Angeli.',
      ),
      assumptionDay(
        'Maria ci protegge dal Cielo',
        'Consideriamo che Maria è gloriosa nel Cielo per la protezione che ha degli uomini, e perché con gran sollecitudine può sovvenirli nei loro bisogni; ed, animati di viva fede per aver noi protettrice nel Cielo la Madre stessa del nostro Dio, con tutto il cuore supplichiamola così:',
        [
          'Potentissima nostra Protettrice Maria, che vi gloriate nel Cielo di essere avvocata degli uomini, toglieteci dalle mani dell’infernale nemico, e rimetteteci nelle braccia del nostro Dio e Creatore.',
          'Potentissima nostra Protettrice Maria, che essendo nel Cielo avvocata degli uomini siete sollecita che tutti arrivino a salvamento, fate che non ci disperiamo al riflesso delle passate nostre ricadute nei peccati.',
          'Potentissima nostra Protettrice Maria, che per esercitare l’uffizio vostro gradite d’essere continuamente supplicata dagli uomini, otteneteci spirito di vera devozione, e impegnatevi perché v’invochiamo in tutto il tempo della vita, e massime nel tremendo punto di nostra morte.',
        ],
        'Celebriamo con sommo cuore le glorie di Maria e, consolati d’averla in Cielo nostra avvocata, uniamoci col nono coro degli Angeli ad encomiarla.',
      ),
    ],
    after: [
      { prayer: 'ladainha-de-nossa-senhora' },
      {
        title: 'Preghiamo',
        text: `V. È stata esaltata la santa Madre di Dio.
R. Sopra i cori degli Angeli, nel regno celeste.

Perdonate, o Signore, ve ne preghiamo, le colpe dei vostri servi, perché noi, che non possiamo piacervi con le nostre opere, siamo salvati per l’intercessione della Madre del vostro Figlio, nostro Signore.`,
      },
      FOR_THE_POPE,
    ],
  },
  'saint-michael': {
    source: `Le salutazioni sono della Corona Angelica, qui con uno dei nove cori degli Angeli ogni giorno. ${RACCOLTA}`,
    before: [
      {
        text: `V. O Dio, vieni a salvarmi.
R. Signore, vieni presto in mio aiuto.
Gloria al Padre.`,
      },
    ],
    days: [
      ['Con i Serafini', 'del celeste coro dei Serafini, ci renda il Signore degni della fiamma di perfetta carità.'],
      ['Con i Cherubini', 'del coro celeste dei Cherubini, voglia il Signore darci grazia di abbandonare la via del peccato e correre in quella della cristiana perfezione.'],
      ['Con i Troni', 'del sacro coro dei Troni, infonda il Signore nei nostri cuori uno spirito di vera e sincera umiltà.'],
      ['Con le Dominazioni', 'del coro celeste delle Dominazioni, ci dia grazia il Signore di dominare i nostri sensi e correggere le depravate passioni.'],
      ['Con le Potestà', 'del coro celeste delle Potestà, il Signore si degni proteggere le anime nostre dalle insidie e tentazioni del demonio.'],
      ['Con le Virtù', 'del coro delle ammirabili Virtù celesti, non permetta il Signore che cadiamo nelle tentazioni, ma ci liberi dal male.'],
      ['Con i Principati', 'del coro celeste dei Principati, riempia il Signore le anime nostre dello spirito di vera e sincera obbedienza.'],
      ['Con gli Arcangeli', 'del coro celeste degli Arcangeli, ci conceda il Signore il dono della perseveranza nella fede e nelle opere buone, per poter giungere all’acquisto della gloria del Paradiso.'],
      ['Con tutti gli Angeli', 'del coro celeste di tutti gli Angeli, si degni il Signore concederci di esser custoditi da essi nella presente vita mortale, e poi condotti alla gloria sempiterna dei Cieli.'],
    ].map(([title, text]) => ({
      title,
      text: `Un Padre nostro e tre Ave Maria.\n\nAd intercessione di San Michele e ${text} Amen.`,
    })),
    after: [
      {
        text: 'Quattro Padre nostro: a San Michele, a San Gabriele, a San Raffaele e al nostro Angelo Custode.',
      },
      {
        title: 'Antifona',
        text: `Gloriosissimo San Michele, capo e duce degli eserciti celesti, depositario delle anime, debellatore degli spiriti ribelli, domestico nella reggia di Dio, dopo Gesù Cristo condottiero nostro ammirabile, di sovrumana eccellenza e virtù, degnatevi liberare tutti noi, che a voi con fiducia ricorriamo, da ogni male; e fate, per la vostra impareggiabile protezione, che ogni dì avanziamo nel servire fedelmente il nostro Dio.`,
      },
      {
        title: 'Preghiamo',
        text: `V. Pregate per noi, o beatissimo nostro San Michele, Principe della Chiesa di Gesù Cristo.
R. Perché possiamo esser fatti degni delle sue promesse.

Onnipotente, sempiterno Dio, che con prodigio di bontà e misericordia, per salvezza comune degli uomini, eleggeste a Principe della vostra Chiesa il gloriosissimo Arcangelo San Michele, fateci degni, vi preghiamo, di essere, per la benefica sua protezione, liberati da tutti i nostri nemici; sicché nella nostra morte niuno di essi ci molesti, ma ci sia dato di essere da lui medesimo introdotti alla presenza della eccelsa vostra divina Maestà. Per i meriti di Gesù Cristo Signor nostro. Amen.`,
      },
      { prayer: 'sao-miguel-arcanjo' },
    ],
  },
  'saint-therese': {
    source:
      'La novena dei 24 Gloria, detta anche novena delle rose, fu diffusa dal padre Putigan, gesuita, dal 1925. È una devozione popolare. L’orazione finale è del Messale Romano del 1962, tradotta dal latino per questa app.',
    before: [
      {
        title: 'Preghiera',
        text: `Santissima Trinità, Padre, Figlio e Spirito Santo, io vi ringrazio di tutti i favori e di tutte le grazie con cui avete arricchito l’anima della vostra serva Santa Teresa di Gesù Bambino durante i ventiquattro anni passati sulla terra. Per i meriti di così cara Santa, concedetemi la grazia che ardentemente vi chiedo, se è conforme alla vostra santissima volontà e al bene dell’anima mia.`,
      },
      {
        text: 'Ventiquattro volte il Gloria al Padre, aggiungendo ogni volta: Santa Teresa di Gesù Bambino, pregate per noi.',
      },
    ],
    after: [
      {
        title: 'Preghiamo',
        text: `O Signore, che avete detto: «Se non diventerete come i bambini, non entrerete nel regno dei cieli», concedeteci, ve ne preghiamo, di seguire le orme della vergine Santa Teresa nell’umiltà e nella semplicità del cuore, così da conseguire i premi eterni. Voi che vivete e regnate nei secoli dei secoli. Amen.`,
      },
    ],
  },
  'guardian-angel': {
    source:
      'L’Angelo di Dio ha l’indulgenza della Santa Sede dal 1795. La seconda preghiera è del libro «L’italiano cattolico» (1918), e l’ultima del Messale Romano, della memoria dei Santi Angeli Custodi.',
    before: [{ prayer: 'anjo-da-guarda' }, { prayer: 'meu-anjo-da-guarda' }],
    after: [{ text: PRAYERS }, { prayer: 'santos-anjos-da-guarda' }],
  },
  'our-lady-of-aparecida': {
    source:
      'La consacrazione è quella che Papa Francesco pregò nel Santuario di Aparecida, in Brasile, il 24 luglio 2013, qui tradotta dal portoghese per questa app.',
    before: [{ prayer: 'consagracao-aparecida' }, { text: THREE_HAIL_MARYS }],
    after: [
      { prayer: 'salve-rainha' },
      {
        text: `V. Nostra Signora della Concezione di Aparecida.
R. Pregate per noi.`,
      },
    ],
  },
  'immaculate-conception': {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Orazione preparatoria',
        text: `Vergine purissima, concepita senza peccato, e fin da quel primo istante tutta bella e senza macchia, gloriosa Maria, piena di grazia, Madre del mio Dio, Regina degli Angeli e degli uomini, io umilmente vi riverisco come Madre del mio Salvatore, che, quantunque Dio, m’ha insegnato con la sua stima, col suo rispetto e con la sua sommissione verso di voi, quali onori e quali omaggi io debba prestarvi. Degnatevi, vi prego, ricevere ciò che in questa novena vi consacro. Voi siete il sicuro asilo dei peccatori penitenti; ho dunque ragione di ricorrere a voi. Siete Madre di misericordia; non potrete adunque non essere intenerita dalle mie miserie. Siete, dopo Gesù Cristo, tutta la mia speranza; non potrete non gradire la tenera confidenza che ho in voi. Fatemi degno di chiamarmi vostro figlio, affinché possa dirvi con fiducia: mostratevi Madre.

Nove Ave Maria e un Gloria al Padre.`,
      },
    ],
    days: [
      'Eccomi ai vostri santissimi piedi, o Vergine Immacolata. Io mi rallegro grandemente con voi, che fin dall’eternità siete stata eletta Madre del Verbo eterno e preservata dalla colpa originale. Ringrazio e benedico la Santissima Trinità, che vi ha arricchita di questi privilegi nella vostra Concezione; e vi supplico umilmente ad impetrarmi grazia di vincere quei tristi effetti che in me ha prodotto il peccato originale. Deh! voi fate che io li superi e non lasci mai di amare il mio Dio.',
      'O Giglio immacolato di purità, Maria, io mi congratulo con voi, che fino dal primo istante della vostra Concezione siete stata ricolmata di grazia, e che di più vi sia stato conferito l’uso perfetto di ragione. Ringrazio ed adoro la Santissima Trinità, che vi ha compartiti così sublimi doni; e mi confondo tutto dinanzi a voi nel vedermi così povero di grazia. Voi, che così pienamente foste ricolmata di celeste grazia, deh! partecipatene all’anima mia e fatemi partecipe dei tesori del vostro Immacolato Concepimento.',
      'O mistica Rosa di purità, Maria, io mi rallegro con voi, che avete gloriosamente trionfato nella vostra Immacolata Concezione del serpente infernale, e che siete stata concepita senza macchia di peccato originale. Ringrazio e lodo con tutto il cuore la Santissima Trinità, che vi ha concesso tal privilegio, e vi supplico di ottenermi valore da superare ogni insidia del nemico infernale e non macchiare col peccato l’anima mia. Deh! voi sempre aiutatemi; e fate che con la vostra protezione sempre trionfi dei comuni nemici della mia eterna salute.',
      'O Specchio di purità, Immacolata Maria Vergine, io godo al sommo nel vedere che siano state infuse in voi, sin dalla vostra Concezione, le più sublimi e perfette virtù, ed insieme tutti i doni dello Spirito Santo. Ringrazio e lodo la Santissima Trinità, che vi ha favorito con questi privilegi; e vi supplico, o Madre benigna, ad ottenermi la pratica delle virtù e rendermi così degno di ricevere i doni e la grazia dello Spirito Santo.',
      'O Luna rilucente di purità, Maria, io mi congratulo con voi, mentre il mistero del vostro Immacolato Concepimento è stato il principio della salute di tutto il genere umano e l’allegrezza di tutto il mondo. Ringrazio e benedico la Santissima Trinità, che ha così magnificato e glorificato la vostra persona; e vi supplico di ottenermi grazia di sapermi approfittare della Passione e Morte del vostro Gesù, affinché non sia per me inutile il Sangue sparso sulla Croce; e fate che io viva santamente e mi salvi.',
      'O Stella risplendentissima di purità, Immacolata Maria, io mi rallegro con voi, che l’Immacolato vostro Concepimento abbia recato un gaudio grandissimo a tutti gli Angeli del Paradiso. Ringrazio e benedico la Santissima Trinità, che vi ha arricchita di così bel privilegio. Deh! fate che io entri un giorno a parte di questa gioia, e possa in compagnia degli Angeli lodarvi e benedirvi in eterno.',
      'O Aurora sorgente di purità, Immacolata Maria, io mi rallegro con voi, ed ammiro che nel momento stesso della vostra Concezione siete stata confermata in grazia e resa impeccabile. Ringrazio ed esalto la Santissima Trinità, che ha contraddistinta voi sola con questo particolare privilegio. Deh! impetratemi, o Vergine Santa, un totale e continuo aborrimento alla colpa sopra ogni altro male, e fate che piuttosto io muoia che commetterla mai più.',
      'O Sole senza macchia, Vergine Maria, io mi congratulo con voi, e godo che nella vostra Concezione sia stata da Dio conferita a voi una grazia maggiore e più copiosa che non ebbero tutti gli Angeli e tutti i Santi nel colmo dei loro meriti. Ringrazio ed ammiro la somma beneficenza della Santissima Trinità, che vi ha dispensato questo privilegio. Deh! fate che io corrisponda alla grazia divina e mai ne abusi; mutatemi il cuore, e fate che fin d’ora incominci il mio ravvedimento.',
      'O Luce viva di santità ed Esempio di purità, Immacolata Vergine e Madre Maria, voi appena concepita adoraste profondamente Iddio e lo ringraziaste, giacché col mezzo vostro, sciolta la maledizione antica, veniva la piena benedizione sopra i figli di Adamo. Deh! voi fate che questa benedizione accenda nel mio cuore amor verso Dio. Voi infiammatelo, acciocché io ami costantemente il Signore in terra, e poi lo goda eternamente in Paradiso, dove possa ringraziarlo più ardentemente dei singolari privilegi a voi conceduti e godere di vedervi coronata di tanta gloria.',
    ].map((text) => ({ text })),
    after: [
      {
        title: 'Tota pulchra',
        text: `V. Tutta bella siete, o Maria.
R. Tutta bella siete, o Maria.
V. E la macchia originale non è in voi.
R. E la macchia originale non è in voi.
V. Voi siete la gloria di Gerusalemme.
R. Voi, la letizia d’Israele.
V. Voi, l’onore del nostro popolo.
R. Voi, l’avvocata dei peccatori.
V. O Maria.
R. O Maria.
V. Vergine prudentissima.
R. Madre clementissima.
V. Pregate per noi.
R. Intercedete per noi presso il Signore Gesù Cristo.`,
      },
      {
        title: 'Preghiamo',
        text: `V. Nella vostra Concezione, o Vergine, foste immacolata.
R. Pregate per noi il Padre, il cui Figlio avete dato alla luce.

O Dio, che con l’Immacolata Concezione della Vergine preparaste al vostro Figlio una degna dimora, vi preghiamo: voi, che per la morte del medesimo vostro Figlio, da voi prevista, la preservaste da ogni macchia, concedete anche a noi, purificati per la sua intercessione, di giungere fino a voi.`,
      },
      FOR_THE_POPE,
    ],
  },
  christmas: {
    source:
      'Le antifone di ogni giorno sono della liturgia d’Avvento, con le sette antifone «O» dal 17 al 23 dicembre, tradotte dal latino per questa app. Le invocazioni e l’orazione finale sono dei Misteri della Sacra Infanzia, nella Raccolta, la raccolta ufficiale delle preghiere con indulgenza della Santa Sede (Roma, 1886).',
    before: [
      {
        text: `V. Il Signore, il Re che viene.
R. Venite, adoriamo.`,
      },
    ],
    days: [
      ['Stillate, cieli', 'Stillate, cieli, dall’alto, e le nubi piovano il Giusto; si apra la terra e germogli il Salvatore.'],
      ['O Sapienza', 'O Sapienza, che esci dalla bocca dell’Altissimo, ti estendi ai confini del mondo e tutto disponi con forza e dolcezza: vieni, insegnaci la via della prudenza.'],
      ['O Adonai', 'O Adonai, guida della casa d’Israele, che sei apparso a Mosè nel fuoco del roveto ardente e sul Sinai gli hai dato la legge: vieni a redimerci con braccio potente.'],
      ['O Radice di Iesse', 'O Radice di Iesse, che ti innalzi come segno per i popoli, davanti a te tacciono i re della terra e le nazioni ti invocano: vieni a liberarci, non tardare.'],
      ['O Chiave di Davide', 'O Chiave di Davide e scettro della casa d’Israele, che apri e nessuno può chiudere, chiudi e nessuno può aprire: vieni, libera dal carcere l’uomo prigioniero, che giace nelle tenebre e nell’ombra di morte.'],
      ['O Astro che sorgi', 'O Astro che sorgi, splendore della luce eterna e sole di giustizia: vieni, illumina chi giace nelle tenebre e nell’ombra di morte.'],
      ['O Re delle genti', 'O Re delle genti, da loro atteso, pietra angolare che riunisci i popoli in uno: vieni, e salva l’uomo che hai formato dalla terra.'],
      ['O Emmanuele', 'O Emmanuele, nostro re e legislatore, speranza e salvezza dei popoli: vieni a salvarci, o Signore nostro Dio.'],
      ['Oggi saprete', 'Oggi saprete che il Signore viene a salvarci, e domani vedrete la sua gloria.'],
    ].map(([title, text]) => ({ title, text })),
    after: [
      { prayer: 'magnificat' },
      {
        title: 'A Gesù Bambino',
        text: `Gesù Bambino dolcissimo, che, disceso per nostra salvezza dal seno del Padre e concepito di Spirito Santo, non aborriste il seno di una Vergine; o Verbo che, fatto carne, prendeste la forma di servo, abbiate pietà di noi. Ave Maria.

Gesù Bambino dolcissimo, che per mezzo della Vergine vostra Madre visitaste Elisabetta, riempiste di Spirito Santo il vostro precursore San Giovanni Battista e lo santificaste nel ventre stesso della sua madre, abbiate pietà di noi. Ave Maria.

Gesù Bambino dolcissimo, che per nove mesi steste rinchiuso nel ventre di Maria Vergine, da lei e da San Giuseppe aspettato con ardentissimi desideri e quindi offerto al divin Padre per la salvezza del mondo, abbiate pietà di noi. Ave Maria.`,
      },
      {
        title: 'Preghiamo',
        text: `Onnipotente sempiterno Dio, Signore del cielo e della terra, che vi rivelate ai piccoli, concedeteci, ve ne preghiamo, che, venerando con degno onore i santi misteri del vostro Figlio, Gesù Bambino, e imitandoli fedelmente, possiamo giungere al regno dei cieli promesso ai piccoli. Per lo stesso Cristo nostro Signore. Amen.`,
      },
    ],
  },
};
