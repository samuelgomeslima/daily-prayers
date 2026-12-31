import { litany } from '@/constants/bilingual-prayers';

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
 * - The Raccolta, the official collection of indulgenced prayers (Rome, 1886, and the English
 *   edition of 1910): Memorare and "My Queen, my Mother" in English, to Our Lady of Mount Carmel
 *   and the Memorare to Saint Joseph.
 * - vatican.va: the litany of Our Lady and Patris corde (Hail, Guardian of the Redeemer). The
 *   consecration to Our Lady of Aparecida in English.
 * - The bishops of the United States and opusdei.org: the titles of the litany of Saint Joseph,
 *   with the ones that the Holy See added in 2021.
 * - "L’italiano cattolico" (1918): the thanksgiving to the Guardian Angel, in Italian.
 *
 * Translated for this app: the collect of the Guardian Angels (from Latin), the thanksgiving to
 * the Guardian Angel (from Italian, into English), the consecration to Our Lady of Aparecida
 * (from Portuguese, into Italian), and "O mia Signora, o Madre mia" (from Latin).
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
  'lembrai-vos': {
    'en-US': {
      title: 'Memorare',
      text: 'Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thy intercession, was left unaided. Inspired with this confidence, I fly unto thee, O Virgin of virgins, my Mother; to thee I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy clemency hear and answer me. Amen.',
    },
    'it-IT': {
      title: 'Ricordati, o piissima Vergine Maria (Memorare)',
      text: 'Ricordati, o piissima Vergine Maria, che non si è mai udito al mondo che alcuno abbia ricorso al tuo patrocinio, implorato il tuo aiuto, chiesto la tua protezione e sia stato abbandonato. Animato da tale confidenza, a te ricorro, o Madre, Vergine delle vergini, a te vengo e, peccatore contrito, innanzi a te mi prostro. Non volere, o Madre del Verbo, disprezzare le mie preghiere, ma ascoltami propizia ed esaudiscimi. Amen.',
    },
  },
  'o-senhora-minha': {
    'en-US': {
      title: 'My Queen, my Mother',
      text: 'My Queen, my Mother! I give thee all myself, and, to show my devotion to thee, I consecrate to thee this day my eyes, ears, mouth, heart, my entire self. Wherefore, O loving Mother, as I am thy own, keep me, defend me, as thy property and possession. Amen.',
    },
    'it-IT': {
      title: 'O mia Signora, o Madre mia',
      text: 'O mia Signora, o Madre mia, io mi offro tutto a te e, per darti prova della mia devozione, ti consacro oggi i miei occhi, le mie orecchie, la mia bocca, il mio cuore e tutto me stesso. Poiché dunque sono tuo, o buona Madre, custodiscimi e difendimi come cosa e proprietà tua. Amen.',
    },
  },
  'rainha-do-ceu': {
    'en-US': {
      title: 'Queen of Heaven (Regina Caeli)',
      text: `Queen of heaven, rejoice, alleluia.
For he whom you did merit to bear, alleluia.
Has risen, as he said, alleluia.
Pray for us to God, alleluia.

V. Rejoice and be glad, O Virgin Mary, alleluia.
R. For the Lord has truly risen, alleluia.

Let us pray: O God, who gave joy to the world through the resurrection of thy Son, our Lord Jesus Christ, grant, we beseech thee, that through the intercession of the Virgin Mary, his Mother, we may obtain the joys of everlasting life. Through the same Christ our Lord. Amen.`,
    },
    'it-IT': {
      title: 'Regina dei cieli (Regina Caeli)',
      text: `Regina dei cieli, rallegrati, alleluia;
Cristo, che hai portato nel grembo, alleluia,
è risorto, come aveva promesso, alleluia.
Prega il Signore per noi, alleluia.

V. Rallegrati, Vergine Maria, alleluia.
R. Il Signore è veramente risorto, alleluia.

Preghiamo: O Dio, che nella gloriosa risurrezione del tuo Figlio hai ridato la gioia al mondo intero, per intercessione di Maria Vergine concedi a noi di godere la gioia della vita senza fine. Per Cristo nostro Signore. Amen.`,
    },
  },
  'nossa-senhora-do-carmo': {
    'en-US': {
      title: 'Prayer to Our Lady of Mount Carmel',
      text: 'O most blessed Virgin Immaculate, the beauty and splendor of Carmel, thou who regardest with eyes of special love those who wear thy blessed habit, look kindly upon me and spread over me the mantle of thy maternal protection. Strengthen my weakness with thy power, illuminate the darkness of my mind with thy wisdom, increase in me the virtues of faith, hope and charity. Adorn my soul with such graces and virtues that it may be ever dear to thy divine Son and to thee. Assist me in life, console me in death with thy dear presence, and present me to the Holy Trinity as thy child and devoted servant, eternally to praise and bless thee in Paradise. Amen.',
    },
    'it-IT': {
      title: 'Preghiera alla Vergine del Carmine',
      text: 'O beatissima Vergine immacolata, decoro e splendore del Carmelo, voi, che riguardate con occhio di particolare bontà chi veste il benedetto vostro abito, riguardate benignamente anche me e ricopritemi col manto della vostra materna protezione. Fortificate la mia fiacchezza col vostro potere, illuminate le tenebre della mia mente con la vostra sapienza, accrescete in me la fede, la speranza e la carità. Adornate l’anima mia di tali grazie e virtù, che sia sempre cara al vostro divin Figliuolo e a voi. Assistetemi in vita, consolatemi in morte con la vostra amabilissima presenza, e presentatemi all’augustissima Trinità come vostro figlio e servo devoto, per eternamente lodarvi e benedirvi in Paradiso. Amen.',
    },
  },
  'consagracao-aparecida': {
    'en-US': {
      title: 'Consecration to Our Lady of Aparecida',
      text: 'Mary Most Holy, by the merits of Our Lord Jesus Christ, in your beloved image of Aparecida, spread infinite favors over all Brazil. I, unworthy to be counted among your sons and daughters but full of desire to share in the blessings of your mercy, lie prostrate at your feet. To you I consecrate my intentions, that they may ever dwell on the love that you merit; to you I consecrate my tongue that it may ever praise you and spread your devotion; to you I consecrate my heart, that, after God, I may love you above all things. Receive me, incomparable Queen, you whom Christ Crucified gave to us as Mother, and count me among your blessed sons and daughters; take me under your protection; come to my aid in all my needs, both spiritual and temporal, and above all at the hour of my death. Bless me, heavenly helper, and through your powerful intercession, give me strength in my weakness, so that, by serving you faithfully in this life, I may praise you, love you and give you thanks in heaven, for all eternity. Let it be!',
    },
    'it-IT': {
      title: 'Consacrazione alla Madonna di Aparecida',
      text: 'O Maria Santissima, per i meriti di Nostro Signore Gesù Cristo, nella vostra amata immagine di Aparecida, voi spargete innumerevoli benefici su tutto il Brasile. Io, benché indegno di appartenere al numero dei vostri figli e figlie, ma pieno del desiderio di partecipare ai benefici della vostra misericordia, prostrato ai vostri piedi, vi consacro la mia mente, perché sempre pensi all’amore che meritate; vi consacro la mia lingua, perché sempre vi lodi e diffonda la vostra devozione; vi consacro il mio cuore, perché, dopo Dio, vi ami sopra ogni cosa. Ricevetemi, o Regina incomparabile, voi che Cristo crocifisso ci ha dato per Madre, nel numero beato dei vostri figli e figlie; accoglietemi sotto la vostra protezione; soccorretemi in tutte le mie necessità, spirituali e temporali, soprattutto nell’ora della mia morte. Beneditemi, o celeste cooperatrice, e con la vostra potente intercessione fortificatemi nella mia debolezza, affinché, servendovi fedelmente in questa vita, possa lodarvi, amarvi e rendervi grazie in cielo, per tutta l’eternità. Così sia!',
    },
  },
  'ladainha-de-nossa-senhora': {
    'en-US': {
      title: 'Litany of Our Lady',
      text: `Lord, have mercy.
Christ, have mercy.
Lord, have mercy.
Christ, hear us.
Christ, graciously hear us.

God, the Father of heaven, have mercy on us.
God the Son, Redeemer of the world.
God the Holy Spirit.
Holy Trinity, one God.

${litany('pray for us', 'Holy Mary, Holy Mother of God, Holy Virgin of virgins, Mother of Christ, Mother of the Church, Mother of mercy, Mother of divine grace, Mother of hope, Mother most pure, Mother most chaste, Mother inviolate, Mother undefiled, Mother most amiable, Mother most admirable, Mother of good counsel, Mother of our Creator, Mother of our Savior, Virgin most prudent, Virgin most venerable, Virgin most renowned, Virgin most powerful, Virgin most merciful, Virgin most faithful, Mirror of justice, Seat of wisdom, Cause of our joy, Spiritual vessel, Vessel of honor, Singular vessel of devotion, Mystical rose, Tower of David, Tower of ivory, House of gold, Ark of the covenant, Gate of heaven, Morning star, Health of the sick, Refuge of sinners, Solace of migrants, Comfort of the afflicted, Help of Christians, Queen of angels, Queen of patriarchs, Queen of prophets, Queen of apostles, Queen of martyrs, Queen of confessors, Queen of virgins, Queen of all saints, Queen conceived without original sin, Queen assumed into heaven, Queen of the most holy Rosary, Queen of families, Queen of peace')}

Lamb of God, who take away the sins of the world, spare us, O Lord.
Lamb of God, who take away the sins of the world, graciously hear us, O Lord.
Lamb of God, who take away the sins of the world, have mercy on us.

V. Pray for us, O holy Mother of God.
R. That we may be made worthy of the promises of Christ.

Let us pray: Grant, we beseech thee, O Lord God, that we, thy servants, may enjoy perpetual health of mind and body, and, by the glorious intercession of blessed Mary, ever Virgin, may be delivered from present sorrow and enjoy eternal happiness. Through Christ our Lord. Amen.`,
    },
    'it-IT': {
      title: 'Litanie della Beata Vergine Maria',
      text: `Signore, pietà.
Cristo, pietà.
Signore, pietà.
Cristo, ascoltaci.
Cristo, esaudiscici.

Padre del cielo, che sei Dio, abbi pietà di noi.
Figlio, Redentore del mondo, che sei Dio.
Spirito Santo, che sei Dio.
Santa Trinità, unico Dio.

${litany('prega per noi', 'Santa Maria, Santa Madre di Dio, Santa Vergine delle vergini, Madre di Cristo, Madre della Chiesa, Madre di misericordia, Madre della divina grazia, Madre della speranza, Madre purissima, Madre castissima, Madre sempre vergine, Madre immacolata, Madre degna d’amore, Madre ammirabile, Madre del buon consiglio, Madre del Creatore, Madre del Salvatore, Vergine prudente, Vergine degna di onore, Vergine degna di lode, Vergine potente, Vergine clemente, Vergine fedele, Specchio di perfezione, Sede della Sapienza, Fonte della nostra gioia, Tempio dello Spirito Santo, Tabernacolo dell’eterna gloria, Dimora consacrata di Dio, Rosa mistica, Torre della santa città di Davide, Fortezza inespugnabile, Santuario della divina presenza, Arca dell’alleanza, Porta del cielo, Stella del mattino, Salute degli infermi, Rifugio dei peccatori, Conforto dei migranti, Consolatrice degli afflitti, Aiuto dei cristiani, Regina degli angeli, Regina dei patriarchi, Regina dei profeti, Regina degli apostoli, Regina dei martiri, Regina dei confessori della fede, Regina delle vergini, Regina di tutti i santi, Regina concepita senza peccato, Regina assunta in cielo, Regina del rosario, Regina della famiglia, Regina della pace')}

Agnello di Dio, che togli i peccati del mondo, perdonaci, o Signore.
Agnello di Dio, che togli i peccati del mondo, ascoltaci, o Signore.
Agnello di Dio, che togli i peccati del mondo, abbi pietà di noi.

V. Prega per noi, santa Madre di Dio.
R. E saremo degni delle promesse di Cristo.

Preghiamo: Concedi ai tuoi fedeli, Signore Dio nostro, di godere sempre la salute del corpo e dello spirito, per la gloriosa intercessione di Maria santissima, sempre vergine; salvaci dai mali che ora ci rattristano e guidaci alla gioia senza fine. Per Cristo nostro Signore. Amen.`,
    },
  },
  'lembrai-vos-sao-jose': {
    'en-US': {
      title: 'Memorare to Saint Joseph',
      text: 'Remember, most pure spouse of Mary ever Virgin, my loving protector, Saint Joseph, that never has it been heard that anyone ever invoked thy protection, or besought aid of thee, without being consoled. In this confidence I come before thee, I fervently recommend myself to thee. Despise not my prayer, foster father of our Redeemer, but do thou in thy pity receive it. Amen.',
    },
    'it-IT': {
      title: 'Vi ricordi, o purissimo Sposo di Maria',
      text: 'Vi ricordi, o purissimo Sposo di Maria Vergine, o dolce Protettore mio San Giuseppe, che mai non si udì aver alcuno invocata la vostra protezione e chiesto aiuto da voi senza essere stato consolato. Con questa fiducia io vengo al cospetto vostro e a voi fervorosamente mi raccomando. Deh! non abbiate in dispregio la mia preghiera, o Padre putativo del Redentore, ma ricevetela pietosamente. Amen.',
    },
  },
  'salve-guardiao-do-redentor': {
    'en-US': {
      title: 'Hail, Guardian of the Redeemer',
      text: `Hail, Guardian of the Redeemer,
Spouse of the Blessed Virgin Mary.
To you God entrusted his only Son;
in you Mary placed her trust;
with you Christ became man.

Blessed Joseph, to us too,
show yourself a father
and guide us in the path of life.
Obtain for us grace, mercy, and courage,
and defend us from every evil. Amen.`,
    },
    'it-IT': {
      title: 'Salve, custode del Redentore',
      text: `Salve, custode del Redentore,
e sposo della Vergine Maria.
A te Dio affidò il suo Figlio;
in te Maria ripose la sua fiducia;
con te Cristo diventò uomo.

O Beato Giuseppe, mostrati padre anche per noi,
e guidaci nel cammino della vita.
Ottienici grazia, misericordia e coraggio,
e difendici da ogni male. Amen.`,
    },
  },
  'ladainha-de-sao-jose': {
    'en-US': {
      title: 'Litany of Saint Joseph',
      text: `Lord, have mercy.
Christ, have mercy.
Lord, have mercy.
Christ, hear us.
Christ, graciously hear us.

God, the Father of heaven, have mercy on us.
God the Son, Redeemer of the world.
God the Holy Spirit.
Holy Trinity, one God.

${litany('pray for us', 'Holy Mary, Saint Joseph, Illustrious son of David, Light of patriarchs, Spouse of the Mother of God, Guardian of the Redeemer, Pure guardian of the Virgin, Provider for the Son of God, Zealous defender of Christ, Servant of Christ, Minister of salvation, Head of the Holy Family, Joseph most just, Joseph most chaste, Joseph most prudent, Joseph most brave, Joseph most obedient, Joseph most loyal, Mirror of patience, Lover of poverty, Model for workers, Glory of family life, Guardian of virgins, Cornerstone of families, Support in difficulties, Comfort of the sorrowing, Hope of the sick, Patron of exiles, Patron of the afflicted, Patron of the poor, Patron of the dying, Terror of demons, Protector of the holy Church')}

Lamb of God, who take away the sins of the world, spare us, O Lord.
Lamb of God, who take away the sins of the world, graciously hear us, O Lord.
Lamb of God, who take away the sins of the world, have mercy on us.

V. He made him master of his house.
R. And ruler of all his possessions.

Let us pray: O God, who in thine ineffable providence didst vouchsafe to choose blessed Joseph to be the spouse of thy most holy Mother; grant, we beseech thee, that we may have him for our intercessor in heaven, whom on earth we venerate as our holy protector. Who livest and reignest, world without end. Amen.`,
    },
    'it-IT': {
      title: 'Litanie di San Giuseppe',
      text: `Signore, pietà.
Cristo, pietà.
Signore, pietà.
Cristo, ascoltaci.
Cristo, esaudiscici.

Padre del cielo, che sei Dio, abbi pietà di noi.
Figlio, Redentore del mondo, che sei Dio.
Spirito Santo, che sei Dio.
Santa Trinità, unico Dio.

${litany('prega per noi', 'Santa Maria, San Giuseppe, Glorioso figlio di Davide, Splendore dei Patriarchi, Sposo della Madre di Dio, Custode del Redentore, Custode purissimo della Vergine, Tu che nutristi il Figlio di Dio, Solerte difensore di Cristo, Servo di Cristo, Ministro della salvezza, Capo dell’alma Famiglia, O Giuseppe giustissimo, O Giuseppe castissimo, O Giuseppe prudentissimo, O Giuseppe fortissimo, O Giuseppe obbedientissimo, O Giuseppe fedelissimo, Modello di pazienza, Amante della povertà, Modello dei lavoratori, Decoro della vita domestica, Custode dei vergini, Sostegno delle famiglie, Sostegno nelle difficoltà, Conforto dei sofferenti, Speranza degli infermi, Patrono degli esuli, Patrono degli afflitti, Patrono dei poveri, Patrono dei moribondi, Terrore dei demoni, Protettore della santa Chiesa')}

Agnello di Dio, che togli i peccati del mondo, perdonaci, o Signore.
Agnello di Dio, che togli i peccati del mondo, ascoltaci, o Signore.
Agnello di Dio, che togli i peccati del mondo, abbi pietà di noi.

V. Lo ha costituito padrone della sua casa.
R. E principe sopra ogni suo possedimento.

Preghiamo: O Dio, che con ineffabile provvidenza ti sei degnato di scegliere il beato Giuseppe a sposo della tua santissima Madre, concedici che meritiamo di avere intercessore in cielo colui che veneriamo protettore in terra. Tu che vivi e regni nei secoli dei secoli. Amen.`,
    },
  },
  'santos-anjos-da-guarda': {
    'en-US': {
      title: 'To the Holy Guardian Angels',
      text: 'O God, who in thine ineffable providence dost vouchsafe to send thy holy angels to guard us, grant to us who pray to thee that we may always be defended by their protection and rejoice in their company for ever. Through Christ our Lord. Amen.',
    },
    'it-IT': {
      title: 'Ai Santi Angeli Custodi',
      text: 'O Dio, che con ineffabile provvidenza ti degni di inviare i tuoi santi Angeli a nostra custodia, concedi a noi che ti supplichiamo di essere sempre difesi dalla loro protezione e di godere eternamente della loro compagnia. Per Cristo nostro Signore. Amen.',
    },
  },
  'meu-anjo-da-guarda': {
    'en-US': {
      title: 'Thanksgiving to the Guardian Angel',
      text: 'My Guardian Angel, true friend, faithful companion and my sure guide, I thank thee for the untiring charity, watchfulness and patience with which thou hast assisted me and dost continually assist me in my spiritual and temporal needs. I ask thy pardon for the displeasure I have so often given thee by disobeying thy loving counsels, by resisting thy wholesome warnings, and by profiting so little from thy holy instructions. Continue, I pray thee, throughout my life, thy most kind protection, so that together with thee I may thank, bless and praise our common Lord for all eternity. Amen.',
    },
    'it-IT': {
      title: 'All’Angelo Custode',
      text: 'Angelo mio Custode, vero amico, compagno fedele e sicura guida mia, io vi ringrazio di quell’indefessa carità, vigilanza e pazienza con cui mi avete assistito e continuamente mi assistete nei miei spirituali e temporali bisogni. Vi domando perdono dei disgusti che tante volte vi ho dato con la disubbidienza ai vostri amorevoli consigli, con la resistenza alle vostre salutevoli ammonizioni, e col profitto così scarso delle vostre sante istruzioni. Continuatemi, vi prego, in tutta la mia vita la benignissima vostra protezione, acciocché possa insieme con voi ringraziare, benedire e lodare per tutta l’eternità il comun Signore. Amen.',
    },
  },
  'visitai-senhor-esta-casa': {
    'en-US': {
      title: 'Visit this house, O Lord',
      text: 'Visit, we beseech thee, O Lord, this dwelling, and drive far from it all the snares of the enemy; let thy holy angels dwell herein, to preserve us in peace; and let thy blessing be always upon us. Through Christ our Lord. Amen.',
    },
    'it-IT': {
      title: 'Visita, o Padre, la nostra casa',
      text: 'Visita, o Padre, la nostra casa e tieni lontano le insidie del nemico; vengano i santi angeli a custodirci nella pace, e la tua benedizione rimanga sempre con noi. Per Cristo nostro Signore. Amen.',
    },
  },
};
