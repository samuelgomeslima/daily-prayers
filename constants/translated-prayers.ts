type TranslatedPrayer = Record<'en-US' | 'it-IT', { title: string; text: string }>;

const HAIL_MARY =
  'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.';
const AVE_MARIA =
  'Ave, o Maria, piena di grazia, il Signore è con te. Tu sei benedetta fra le donne e benedetto è il frutto del tuo seno, Gesù. Santa Maria, Madre di Dio, prega per noi peccatori, adesso e nell’ora della nostra morte. Amen.';

/**
 * The prayers of bilingual-prayers.ts, by id, in the words that the Church publishes in each
 * language, and not translated from Portuguese. Checked in December 2026 with:
 *
 * - The Compendium of the Catechism of the Catholic Church, for most of them.
 * - The bishops of the United States (usccb.org): Creed, Our Father, Angelus, contrition and Holy
 *   Spirit in English. To Saint Joseph too, here with "thee" in the place of "you".
 * - Catechism no. 2 of Baltimore: the Act of Love in English.
 * - The Douay-Rheims Bible: Magnificat and Benedictus in English, in current spelling and with
 *   "tender mercy" in the place of "bowels of the mercy".
 * - The bishops of Italy: to Saint Joseph. Vatican News: the new "Padre nostro".
 * - Holy See Press Office, 29 September 2018: to Saint Michael.
 * - Amoris laetitia, 325, as in Vatican News: to the Holy Family.
 *
 * Not found in an official source: what follows the first sentence of "Vieni, Santo Spirito".
 */
export const TRANSLATED_PRAYERS: Record<string, TranslatedPrayer> = {
  credo: {
    'en-US': {
      title: 'Apostles’ Creed',
      text: 'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    },
    'it-IT': {
      title: 'Credo',
      text: 'Io credo in Dio, Padre onnipotente, Creatore del cielo e della terra; e in Gesù Cristo, suo unico Figlio, nostro Signore, il quale fu concepito di Spirito Santo, nacque da Maria Vergine, patì sotto Ponzio Pilato, fu crocifisso, morì e fu sepolto; discese agli inferi; il terzo giorno risuscitò da morte; salì al cielo, siede alla destra di Dio Padre onnipotente; di là verrà a giudicare i vivi e i morti. Credo nello Spirito Santo, la santa Chiesa cattolica, la comunione dei santi, la remissione dei peccati, la risurrezione della carne, la vita eterna. Amen.',
    },
  },
  'pater-noster': {
    'en-US': {
      title: 'Our Father (Pater Noster)',
      text: 'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
    },
    'it-IT': {
      title: 'Padre nostro (Pater Noster)',
      text: 'Padre nostro, che sei nei cieli, sia santificato il tuo nome, venga il tuo regno, sia fatta la tua volontà, come in cielo così in terra. Dacci oggi il nostro pane quotidiano, e rimetti a noi i nostri debiti come anche noi li rimettiamo ai nostri debitori, e non abbandonarci alla tentazione, ma liberaci dal male. Amen.',
    },
  },
  'ave-maria': {
    'en-US': { title: 'Hail Mary', text: HAIL_MARY },
    'it-IT': { title: 'Ave Maria', text: AVE_MARIA },
  },
  'gloria-patri': {
    'en-US': {
      title: 'Glory Be (Gloria Patri)',
      text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
    },
    'it-IT': {
      title: 'Gloria al Padre (Gloria Patri)',
      text: 'Gloria al Padre e al Figlio e allo Spirito Santo. Come era nel principio, ora e sempre, nei secoli dei secoli. Amen.',
    },
  },
  'vem-espirito-santo': {
    'en-US': {
      title: 'Come, Holy Spirit',
      text: `Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love. Send forth your Spirit, and they shall be created. And you shall renew the face of the earth.

Let us pray: O God, who have taught the hearts of the faithful by the light of the Holy Spirit, grant that in the same Spirit we may be truly wise and ever rejoice in his consolation. Through Christ our Lord. Amen.`,
    },
    'it-IT': {
      title: 'Vieni, Santo Spirito',
      text: `Vieni, Santo Spirito, riempi i cuori dei tuoi fedeli e accendi in essi il fuoco del tuo amore. Manda il tuo Spirito e sarà una nuova creazione. E rinnoverai la faccia della terra.

Preghiamo: O Dio, che hai istruito i tuoi fedeli illuminando i loro cuori con la luce dello Spirito Santo, concedi a noi di avere nello stesso Spirito il gusto del bene e di godere sempre del suo conforto. Per Cristo nostro Signore. Amen.`,
    },
  },
  'a-vossa-protecao': {
    'en-US': {
      title: 'Under Your Protection (Sub Tuum)',
      text: 'We fly to thy protection, O holy Mother of God. Despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin.',
    },
    'it-IT': {
      title: 'Sotto la tua protezione',
      text: 'Sotto la tua protezione cerchiamo rifugio, santa Madre di Dio: non disprezzare le suppliche di noi che siamo nella prova, ma liberaci da ogni pericolo, o Vergine gloriosa e benedetta.',
    },
  },
  magnificat: {
    'en-US': {
      title: 'Magnificat',
      text: 'My soul doth magnify the Lord, and my spirit hath rejoiced in God my Savior; because he hath regarded the humility of his handmaid; for behold, from henceforth all generations shall call me blessed; because he that is mighty hath done great things to me, and holy is his name. And his mercy is from generation unto generations, to them that fear him. He hath shown might in his arm; he hath scattered the proud in the conceit of their heart. He hath put down the mighty from their seat, and hath exalted the humble. He hath filled the hungry with good things, and the rich he hath sent empty away. He hath received Israel his servant, being mindful of his mercy, as he spoke to our fathers, to Abraham and to his seed for ever. Amen.',
    },
    'it-IT': {
      title: 'Magnificat',
      text: 'L’anima mia magnifica il Signore e il mio spirito esulta in Dio, mio salvatore, perché ha guardato l’umiltà della sua serva. D’ora in poi tutte le generazioni mi chiameranno beata. Grandi cose ha fatto in me l’Onnipotente e Santo è il suo nome: di generazione in generazione la sua misericordia si stende su quelli che lo temono. Ha spiegato la potenza del suo braccio, ha disperso i superbi nei pensieri del loro cuore; ha rovesciato i potenti dai troni, ha innalzato gli umili; ha ricolmato di beni gli affamati, ha rimandato i ricchi a mani vuote. Ha soccorso Israele, suo servo, ricordandosi della sua misericordia, come aveva promesso ai nostri padri, ad Abramo e alla sua discendenza, per sempre. Amen.',
    },
  },
  'salve-rainha': {
    'en-US': {
      title: 'Hail, Holy Queen (Salve Regina)',
      text: 'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. Pray for us, O holy Mother of God, that we may be made worthy of the promises of Christ. Amen.',
    },
    'it-IT': {
      title: 'Salve Regina',
      text: 'Salve, Regina, Madre di misericordia; vita, dolcezza e speranza nostra, salve. A te ricorriamo, esuli figli di Eva; a te sospiriamo, gementi e piangenti in questa valle di lacrime. Orsù dunque, avvocata nostra, rivolgi a noi gli occhi tuoi misericordiosi. E mostraci, dopo questo esilio, Gesù, il frutto benedetto del tuo seno. O clemente, o pia, o dolce Vergine Maria. Prega per noi, santa Madre di Dio, perché siamo resi degni delle promesse di Cristo. Amen.',
    },
  },
  angelus: {
    'en-US': {
      title: 'Angelus',
      text: `V. The Angel of the Lord declared unto Mary.
R. And she conceived of the Holy Spirit.

${HAIL_MARY}

V. Behold the handmaid of the Lord.
R. Be it done unto me according to thy word.

${HAIL_MARY}

V. And the Word was made flesh.
R. And dwelt among us.

${HAIL_MARY}

V. Pray for us, O holy Mother of God.
R. That we may be made worthy of the promises of Christ.

Let us pray: Pour forth, we beseech thee, O Lord, thy grace into our hearts, that we, to whom the Incarnation of Christ, thy Son, was made known by the message of an angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.`,
    },
    'it-IT': {
      title: 'Angelus',
      text: `V. L’Angelo del Signore portò l’annunzio a Maria.
R. Ed ella concepì per opera dello Spirito Santo.

${AVE_MARIA}

V. Eccomi, sono la serva del Signore.
R. Si compia in me la tua parola.

${AVE_MARIA}

V. E il Verbo si fece carne.
R. E venne ad abitare in mezzo a noi.

${AVE_MARIA}

V. Prega per noi, santa Madre di Dio.
R. Perché siamo resi degni delle promesse di Cristo.

Preghiamo: Infondi nel nostro spirito la tua grazia, o Padre; tu, che nell’annunzio dell’angelo ci hai rivelato l’incarnazione del tuo Figlio, per la sua passione e la sua croce guidaci alla gloria della risurrezione. Per Cristo nostro Signore. Amen.`,
    },
  },
  'sagrada-familia': {
    'en-US': {
      title: 'Prayer to the Holy Family',
      text: 'Jesus, Mary and Joseph, in you we contemplate the splendor of true love; to you we turn with trust. Holy Family of Nazareth, grant that our families too may be places of communion and prayer, authentic schools of the Gospel and small domestic churches. Holy Family of Nazareth, may families never again experience violence, rejection and division; may all who have been hurt or scandalized find ready comfort and healing. Holy Family of Nazareth, make us once more mindful of the sacredness and inviolability of the family, and its beauty in God’s plan. Jesus, Mary and Joseph, graciously hear our prayer. Amen.',
    },
    'it-IT': {
      title: 'Preghiera alla Santa Famiglia',
      text: 'Gesù, Maria e Giuseppe, in voi contempliamo lo splendore del vero amore, a voi, fiduciosi, ci affidiamo. Santa Famiglia di Nazaret, rendi anche le nostre famiglie luoghi di comunione e cenacoli di preghiera, autentiche scuole di Vangelo e piccole Chiese domestiche. Santa Famiglia di Nazaret, mai più ci siano nelle famiglie episodi di violenza, di chiusura e di divisione; che chiunque sia stato ferito o scandalizzato venga prontamente confortato e guarito. Santa Famiglia di Nazaret, fa’ che tutti ci rendiamo consapevoli del carattere sacro e inviolabile della famiglia, della sua bellezza nel progetto di Dio. Gesù, Maria e Giuseppe, ascoltateci e accogliete la nostra supplica. Amen.',
    },
  },
  'sao-miguel-arcanjo': {
    'en-US': {
      title: 'Saint Michael the Archangel',
      text: 'Saint Michael Archangel, defend us in battle; be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, cast into hell Satan and all the evil spirits who prowl through the world seeking the ruin of souls. Amen.',
    },
    'it-IT': {
      title: 'San Michele Arcangelo',
      text: 'San Michele Arcangelo, difendici nella lotta, sii nostro presidio contro le malvagità e le insidie del demonio. Capo supremo delle milizie celesti, fa’ sprofondare nell’inferno, con la forza di Dio, Satana e gli altri spiriti maligni che vagano per il mondo per la perdizione delle anime. Amen.',
    },
  },
  'oracao-sao-jose': {
    'en-US': {
      title: 'Prayer to Saint Joseph',
      text: 'To thee, O blessed Joseph, do we come in our tribulation, and having implored the help of thy most holy Spouse, we confidently invoke thy patronage also. Through that charity which bound thee to the Immaculate Virgin Mother of God, and through the paternal love with which thou didst embrace the Child Jesus, we humbly beg thee graciously to regard the inheritance which Jesus Christ has purchased by his Blood, and with thy power and strength to aid us in our necessities. O most watchful guardian of the Holy Family, defend the chosen children of Jesus Christ; O most loving father, ward off from us every contagion of error and corrupting influence; O our most mighty protector, be kind to us and from heaven assist us in our struggle with the power of darkness. As once thou didst rescue the Child Jesus from deadly peril, so now protect God’s holy Church from the snares of the enemy and from all adversity; shield, too, each one of us by thy constant protection, so that, supported by thy example and thy aid, we may be able to live piously, to die in holiness, and to obtain eternal happiness in heaven. Amen.',
    },
    'it-IT': {
      title: 'Preghiera a San Giuseppe',
      text: 'A te, o beato Giuseppe, stretti dalla tribolazione ricorriamo, e fiduciosi invochiamo il tuo patrocinio, dopo quello della tua santissima Sposa. Deh! per quel sacro vincolo di carità che ti strinse all’Immacolata Vergine Madre di Dio, e per l’amore paterno che portasti al fanciullo Gesù, guarda, te ne preghiamo, con occhio benigno la cara eredità che Gesù Cristo acquistò col suo sangue, e col tuo potere ed aiuto sovvieni ai nostri bisogni. Proteggi, o provvido Custode della divina Famiglia, l’eletta prole di Gesù Cristo; allontana da noi, o Padre amantissimo, la peste di errori e di vizi che ammorba il mondo; assistici propizio dal cielo in questa lotta contro il potere delle tenebre, o nostro fortissimo protettore; e come un tempo salvasti dalla morte la minacciata vita del pargoletto Gesù, così ora difendi la santa Chiesa di Dio dalle ostili insidie e da ogni avversità; e stendi ognora sopra ciascuno di noi il tuo patrocinio, affinché a tuo esempio e mercé il tuo soccorso, possiamo virtuosamente vivere, piamente morire e conseguire l’eterna beatitudine in cielo. Amen.',
    },
  },
  benedictus: {
    'en-US': {
      title: 'Benedictus',
      text: 'Blessed be the Lord God of Israel, because he hath visited and wrought the redemption of his people; and hath raised up a horn of salvation to us, in the house of David his servant; as he hath spoken by the mouth of his holy prophets, who are from the beginning: salvation from our enemies, and from the hand of all that hate us; to perform mercy to our fathers, and to remember his holy testament, the oath which he swore to Abraham our father, that he would grant to us, that being delivered from the hand of our enemies, we may serve him without fear, in holiness and justice before him, all our days. And thou, child, shalt be called the prophet of the Highest; for thou shalt go before the face of the Lord to prepare his ways, to give knowledge of salvation to his people, unto the remission of their sins, through the tender mercy of our God, in which the Orient from on high hath visited us, to enlighten them that sit in darkness and in the shadow of death, to direct our feet into the way of peace.',
    },
    'it-IT': {
      title: 'Benedictus',
      text: 'Benedetto il Signore, Dio d’Israele, perché ha visitato e redento il suo popolo, e ha suscitato per noi una salvezza potente nella casa di Davide, suo servo, come aveva promesso per bocca dei suoi santi profeti d’un tempo: salvezza dai nostri nemici, e dalle mani di quanti ci odiano. Così egli ha concesso misericordia ai nostri padri e si è ricordato della sua santa alleanza, del giuramento fatto ad Abramo, nostro padre, di concederci, liberati dalle mani dei nemici, di servirlo senza timore, in santità e giustizia al suo cospetto, per tutti i nostri giorni. E tu, bambino, sarai chiamato profeta dell’Altissimo perché andrai innanzi al Signore a preparargli le strade, per dare al suo popolo la conoscenza della salvezza nella remissione dei suoi peccati, grazie alla bontà misericordiosa del nostro Dio, per cui verrà a visitarci dall’alto un sole che sorge, per rischiarare quelli che stanno nelle tenebre e nell’ombra della morte e dirigere i nostri passi sulla via della pace.',
    },
  },
  'anjo-da-guarda': {
    'en-US': {
      title: 'Prayer to the Guardian Angel',
      text: 'Angel of God, my guardian dear, to whom God’s love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.',
    },
    'it-IT': {
      title: 'Angelo di Dio',
      text: 'Angelo di Dio, che sei il mio custode, illumina, custodisci, reggi e governa me, che ti fui affidato dalla pietà celeste. Amen.',
    },
  },
  'ato-de-contricao': {
    'en-US': {
      title: 'Act of Contrition',
      text: 'O my God, I am heartily sorry for having offended thee, and I detest all my sins because of thy just punishments, but most of all because they offend thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of thy grace, to sin no more and to avoid the near occasions of sin. Amen.',
    },
    'it-IT': {
      title: 'Atto di dolore',
      text: 'Mio Dio, mi pento e mi dolgo con tutto il cuore dei miei peccati, perché peccando ho meritato i tuoi castighi, e molto più perché ho offeso te, infinitamente buono e degno di essere amato sopra ogni cosa. Propongo con il tuo santo aiuto di non offenderti mai più e di fuggire le occasioni prossime di peccato. Signore, misericordia, perdonami.',
    },
  },
  'ato-de-caridade': {
    'en-US': {
      title: 'Act of Love',
      text: 'O my God, I love thee above all things, with my whole heart and soul, because thou art all good and worthy of all love. I love my neighbor as myself for the love of thee. I forgive all who have injured me, and ask pardon of all whom I have injured. Amen.',
    },
    'it-IT': {
      title: 'Atto di carità',
      text: 'Mio Dio, ti amo con tutto il cuore sopra ogni cosa, perché sei bene infinito e nostra eterna felicità; e per amor tuo amo il prossimo come me stesso, e perdono le offese ricevute. Signore, che io ti ami sempre più. Amen.',
    },
  },
};
