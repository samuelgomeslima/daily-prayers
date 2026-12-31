export type PrayerTheme = 'daily' | 'mary' | 'joseph' | 'angels';

export type BilingualPrayer = {
  id: string;
  theme: PrayerTheme;
  title: string;
  portuguese: string;
  /** Missing when the prayer was not written in Latin nor published in it. */
  latin?: string;
};

/** The invocations of a litany, each on its line, with the answer only after the first one. */
export const litany = (answer: string, invocations: string) =>
  invocations
    .split(', ')
    .map((invocation, index) => (index === 0 ? `${invocation}, ${answer}.` : `${invocation}.`))
    .join('\n');

export const bilingualPrayers: BilingualPrayer[] = [
  {
    id: 'credo',
    theme: 'daily',
    title: 'Credo',
    portuguese: `Creio em Deus Pai todo-poderoso, Criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus; está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo; na santa Igreja Católica; na comunhão dos santos; na remissão dos pecados; na ressurreição da carne; na vida eterna. Amém.`,
    latin: `Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae; et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus et sepultus; descendit ad inferos; tertia die resurrexit a mortuis; ascendit ad caelos; sedet ad dexteram Dei Patris omnipotentis; inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum; sanctam Ecclesiam catholicam; sanctorum communionem; remissionem peccatorum; carnis resurrectionem; vitam aeternam. Amen.`,
  },
  {
    id: 'pater-noster',
    theme: 'daily',
    title: 'Pai-Nosso (Pater Noster)',
    portuguese:
      'Pai nosso que estais no céu, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu; o pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
    latin:
      'Pater noster, qui es in caelis, sanctificetur nomen tuum; adveniat regnum tuum; fiat voluntas tua, sicut in caelo et in terra. Panem nostrum quotidianum da nobis hodie; et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris; et ne nos inducas in tentationem; sed libera nos a malo. Amen.',
  },
  {
    id: 'ave-maria',
    theme: 'daily',
    title: 'Ave-Maria',
    portuguese:
      'Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.',
    latin:
      'Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.',
  },
  {
    id: 'gloria-patri',
    theme: 'daily',
    title: 'Glória ao Pai (Gloria Patri)',
    portuguese:
      'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',
    latin:
      'Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
  },
  {
    id: 'vem-espirito-santo',
    theme: 'daily',
    title: 'Vinde, Espírito Santo',
    portuguese: `Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai, Senhor, o vosso Espírito e tudo será criado. E renovareis a face da terra.

Oremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, Senhor nosso. Amém.`,
    latin: `Veni, Sancte Spiritus, reple tuorum corda fidelium et tui amoris in eis ignem accende. Emitte Spiritum tuum et creabuntur. Et renovabis faciem terrae.

Oremus: Deus, qui corda fidelium Sancti Spiritus illustratione docuisti, da nobis in eodem Spiritu recta sapere et de eius semper consolatione gaudere. Per Christum Dominum nostrum. Amen.`,
  },
  {
    id: 'a-vossa-protecao',
    theme: 'mary',
    title: 'À Vossa Proteção',
    portuguese: `À vossa proteção recorremos, Santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades, mas livrai-nos sempre de todos os perigos, ó Virgem gloriosa e bendita.`,
    latin: `Sub tuum praesidium confugimus, sancta Dei Genetrix; nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta.`,
  },
  {
    id: 'magnificat',
    theme: 'mary',
    title: 'Magnificat',
    portuguese:
      'A minha alma engrandece o Senhor, e o meu espírito se alegra em Deus, meu Salvador; porque olhou para a humildade de sua serva; doravante todas as gerações me chamarão bem-aventurada; porque o Poderoso fez em mim maravilhas, e Santo é o seu nome. Sua misericórdia se estende, de geração em geração, sobre os que o temem. Manifestou o poder do seu braço: dispersou os soberbos de coração. Derrubou do trono os poderosos e exaltou os humildes. Encheu de bens os famintos, e despediu os ricos de mãos vazias. Acolheu Israel, seu servo, lembrado de sua misericórdia, conforme prometera aos nossos pais, em favor de Abraão e de sua descendência, para sempre. Amém.',
    latin:
      'Magnificat anima mea Dominum; et exsultavit spiritus meus in Deo salutari meo, quia respexit humilitatem ancillae suae. Ecce enim ex hoc beatam me dicent omnes generationes, quia fecit mihi magna qui potens est, et sanctum nomen eius, et misericordia eius in progenies et progenies timentibus eum. Fecit potentiam in brachio suo; dispersit superbos mente cordis sui. Deposuit potentes de sede et exaltavit humiles. Esurientes implevit bonis et divites dimisit inanes. Suscepit Israel puerum suum, recordatus misericordiae suae, sicut locutus est ad patres nostros, Abraham et semini eius in saecula. Amen.',
  },
  {
    id: 'salve-rainha',
    theme: 'mary',
    title: 'Salve Rainha',
    portuguese:
      'Salve, Rainha, Mãe de misericórdia; vida, doçura e esperança nossa, salve. A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.',
    latin:
      'Salve, Regina, mater misericordiae; vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria. Ora pro nobis, sancta Dei Genetrix, ut digni efficiamur promissionibus Christi. Amen.',
  },
  {
    id: 'angelus',
    theme: 'mary',
    title: 'Angelus',
    portuguese: `V. O Anjo do Senhor anunciou a Maria.
R. E ela concebeu do Espírito Santo.

Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.

V. Eis aqui a serva do Senhor.
R. Faça-se em mim segundo a vossa palavra.

Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.

V. E o Verbo se fez carne.
R. E habitou entre nós.

Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.

V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo.

Oremos: Infundi, Senhor, em nossas almas a vossa graça; para que nós, que, pela anunciação do Anjo, conhecemos a encarnação de Jesus Cristo, vosso Filho, pela sua paixão e cruz cheguemos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso. Amém.`,
    latin: `V. Angelus Domini nuntiavit Mariae.
R. Et concepit de Spiritu Sancto.

Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.

V. Ecce ancilla Domini.
R. Fiat mihi secundum verbum tuum.

Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.

V. Et Verbum caro factum est.
R. Et habitavit in nobis.

Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.

V. Ora pro nobis, sancta Dei Genetrix.
R. Ut digni efficiamur promissionibus Christi.

Oremus: Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui incarnationem cognovimus, per passionem eius et crucem ad resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.`,
  },
  {
    id: 'sagrada-familia',
    theme: 'daily',
    title: 'Oração à Sagrada Família',
    portuguese: `Jesus, Maria e José, em vós contemplamos o esplendor do verdadeiro amor; a vós, confiantes, nos dirigimos. Sagrada Família de Nazaré, fazei também das nossas famílias lugares de comunhão e cenáculos de oração, escolas autênticas do Evangelho e pequenas Igrejas domésticas. Sagrada Família de Nazaré, que nunca mais haja nas famílias episódios de violência, de fechamento e divisão; e quem tiver sido ferido ou escandalizado seja rapidamente consolado e curado. Sagrada Família de Nazaré, fazei tomar consciência a todos do caráter sagrado e inviolável da família, da sua beleza no plano de Deus. Jesus, Maria e José, ouvi-nos e acolhei a nossa súplica. Amém.`,
    latin: `Iesu, Maria et Ioseph, in vobis contemplamur splendorem verae amoris; ad vos confidenter convertimur. Sacra Familia Nazarethana, facite etiam nostras familias communionis loca et orationis cenacula, genuinas Evangelii scholas et parvas Ecclesias domesticas. Sacra Familia Nazarethana, ne umquam amplius in familiis violentiae, clausurae atque divisionis eveniant; et qui laesus aut scandalizatus fuerit, celeriter consolationem et curationem experiatur. Sacra Familia Nazarethana, facite omnes sacrum atque inviolabilem familiae characterem eiusque pulchritudinem in Dei consilio agnoscere. Iesu, Maria et Ioseph, exaudite nos et suscipite supplicationem nostram. Amen.`,
  },
  {
    id: 'sao-miguel-arcanjo',
    theme: 'angels',
    title: 'São Miguel Arcanjo',
    portuguese: `São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio. Ordene-lhe Deus, instantemente o pedimos; e vós, Príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e aos outros espíritos malignos, que andam pelo mundo para perder as almas. Amém.`,
    latin: `Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur; tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute in infernum detrude. Amen.`,
  },
  {
    id: 'oracao-sao-jose',
    theme: 'joseph',
    title: 'Oração a São José',
    portuguese: `A vós, São José, recorremos em nossa tribulação e, depois de invocar o auxílio de vossa santíssima Esposa, cheios de confiança, solicitamos também o vosso patrocínio. Por esse laço sagrado de caridade que vos uniu à Imaculada Virgem Maria, Mãe de Deus, e pelo amor paternal que tivestes ao Menino Jesus, ardentemente vos suplicamos que lanceis um olhar benigno à herança que Jesus Cristo conquistou com o seu sangue e nos socorrais, nas nossas necessidades, com o vosso auxílio e poder. Protegei, ó guarda providente da Divina Família, o povo eleito de Jesus Cristo; afastai para longe de nós, ó pai amantíssimo, a peste do erro e do vício; assisti-nos do alto do céu, ó nosso fortíssimo sustentáculo, na luta contra o poder das trevas; e, assim como outrora salvastes da morte a vida ameaçada do Menino Jesus, assim também defendei agora a santa Igreja de Deus contra as ciladas dos inimigos e contra toda adversidade. Amparai a cada um de nós com o vosso constante patrocínio, a fim de que, a vosso exemplo e sustentados com o vosso auxílio, possamos viver virtuosamente, morrer piedosamente e obter no céu a eterna bem-aventurança. Amém.`,
    latin: `Ad te, beate Ioseph, in tribulatione nostra confugimus; atque, implorato sanctissimae tuae Sponsae auxilio, fidenter etiam patrocinium tuum exposcimus. Per eam caritatem, qua te cum immaculata Virgine Dei Genetrice coniunxit, et per paternum amorem quo puerum Iesum amplexus es, humiliter deprecamur ut hereditatem, quam Iesus Christus sanguine suo acquisivit, benigno respicias oculo, ac necessitates nostras auxilio tuo et potentia subleves. Tuere, o custodi providentissime divinae Familiae, Iesus Christi sobolem electam; hostem longe a nobis propulsa, amantissime pater, omnis erroris ac vitiorum pestem; pro nobis tuis auxilio de caelo adesto in hac potestate tenebrarum pugna; et sicut olim puerum Iesum e periculo mortis eripuisti, ita nunc sanctam Dei Ecclesiam ab insidiis hostium cunctaque adversitate defende. Nosque singulos tuo perpetuo patrocinio communitos fac ut, tuo exemplo et auxilio adiuti, pie vivere, pie mori, ac in caelesti beatitudine pervenire valeamus. Amen.`,
  },
  {
    id: 'benedictus',
    theme: 'daily',
    title: 'Benedictus',
    portuguese: `Bendito seja o Senhor, Deus de Israel, porque visitou e libertou o seu povo; e nos suscitou uma força de salvação na casa de Davi, seu servo, como tinha anunciado desde os tempos antigos, pela boca dos seus santos profetas, para nos libertar dos nossos inimigos e das mãos de todos os que nos odeiam; para exercer a misericórdia com nossos pais e lembrar-se da sua santa aliança e do juramento que fez a Abraão, nosso pai, de nos conceder que, sem temor, libertos das mãos dos inimigos, o sirvamos em santidade e justiça, na sua presença, todos os dias de nossa vida. E tu, menino, serás chamado profeta do Altíssimo, porque irás à frente do Senhor a preparar os seus caminhos, para dar ao seu povo o conhecimento da salvação, pela remissão dos seus pecados, graças à entranhável misericórdia de nosso Deus, com que o Sol nascente nos visitará das alturas, para iluminar os que jazem nas trevas e na sombra da morte, e dirigir nossos passos no caminho da paz.`,
    latin: `Benedictus Dominus Deus Israel, quia visitavit et fecit redemptionem plebis suae, et erexit cornu salutis nobis in domo David pueri sui, sicut locutus est per os sanctorum, qui a saeculo sunt, prophetarum eius, salutem ex inimicis nostris et de manu omnium qui oderunt nos; ad faciendam misericordiam cum patribus nostris et memorari testamenti sui sancti, iusjurandum quod iuravit ad Abraham patrem nostrum, daturum se nobis, ut sine timore, de manu inimicorum liberati, serviamus illi in sanctitate et iustitia coram ipso omnibus diebus nostris. Et tu, puer, propheta Altissimi vocaberis; praeibis enim ante faciem Domini parare vias eius, ad dandam scientiam salutis plebi eius in remissionem peccatorum eorum, per viscera misericordiae Dei nostri, in quibus visitabit nos oriens ex alto, illuminare his qui in tenebris et in umbra mortis sedent, ad dirigendos pedes nostros in viam pacis.`,
  },
  {
    id: 'anjo-da-guarda',
    theme: 'angels',
    title: 'Ao Anjo da Guarda',
    portuguese: `Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.`,
    latin: `Angele Dei, qui custos es mei, me tibi commissum pietate superna; hodie illumina, custodi, rege et guberna. Amen.`,
  },
  {
    id: 'ato-de-contricao',
    theme: 'daily',
    title: 'Ato de Contrição',
    portuguese: `Meu Deus, porque sois infinitamente bom e vos amo de todo o coração, arrependo-me de todos os meus pecados e proponho firmemente, com o auxílio da vossa graça, confessar-me, fazer penitência e emendar a minha vida. Amém.`,
    latin: `Deus meus, ex toto corde paenitet me omnium peccatorum meorum, quia peccando non solum poenas a te iuste statutas merui, sed praesertim quia offendi te, summum bonum ac dignum qui super omnia diligaris. Ideo firmiter propono, adiuvante gratia tua, de cetero non peccare et proximam peccandi occasionem fugere. Amen.`,
  },
  {
    id: 'ato-de-caridade',
    theme: 'daily',
    title: 'Ato de Caridade',
    portuguese: `Meu Deus, eu vos amo de todo o coração, sobre todas as coisas, porque sois infinitamente bom e nossa eterna felicidade; e, por amor de vós, amo o meu próximo como a mim mesmo. Amém.`,
    latin: `Domine Deus, amo te super omnia et proximum meum propter te, quia tu es summum bonum, infinitum et perfectissimum, omni amore dignum. In hac caritate vivere et mori propono. Amen.`,
  },
  {
    id: 'lembrai-vos',
    theme: 'mary',
    title: 'Lembrai-vos (Memorare)',
    portuguese:
      'Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado eu, pois, com igual confiança, a vós, Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro a vossos pés. Não desprezeis as minhas súplicas, ó Mãe do Filho de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.',
    latin:
      'Memorare, O piissima Virgo Maria, non esse auditum a saeculo, quemquam ad tua currentem praesidia, tua implorantem auxilia, tua petentem suffragia, esse derelictum. Ego tali animatus confidentia, ad te, Virgo Virginum, Mater, curro, ad te venio, coram te gemens peccator assisto. Noli, Mater Verbi, verba mea despicere; sed audi propitia et exaudi. Amen.',
  },
  {
    id: 'o-senhora-minha',
    theme: 'mary',
    title: 'Ó Senhora minha, ó minha Mãe',
    portuguese:
      'Ó Senhora minha, ó minha Mãe, eu me ofereço todo a vós e, em prova da minha devoção para convosco, vos consagro neste dia os meus olhos, os meus ouvidos, a minha boca, o meu coração e inteiramente todo o meu ser. E porque assim sou vosso, ó incomparável Mãe, guardai-me e defendei-me como coisa e propriedade vossa. Amém.',
    latin:
      'O Domina mea! O Mater mea! Tibi me totum offero, atque, ut me tibi probem devotum, consecro tibi hodie oculos meos, aures meas, os meum, cor meum, plane me totum. Quoniam itaque tuus sum, o bona Mater, serva me, defende me ut rem ac possessionem tuam. Amen.',
  },
  {
    id: 'rainha-do-ceu',
    theme: 'mary',
    title: 'Rainha do Céu (Regina Caeli)',
    portuguese: `Rainha do céu, alegrai-vos, aleluia!
Porque aquele que merecestes trazer em vosso seio, aleluia!
Ressuscitou como disse, aleluia!
Rogai por nós a Deus, aleluia!

V. Exultai e alegrai-vos, ó Virgem Maria, aleluia!
R. Porque o Senhor ressuscitou verdadeiramente, aleluia!

Oremos: Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho Jesus Cristo, Senhor nosso, concedei-nos, vos suplicamos, que por sua Mãe, a Virgem Maria, alcancemos os prazeres da vida eterna. Pelo mesmo Cristo, Senhor nosso. Amém.`,
    latin: `Regina caeli, laetare, alleluia.
Quia quem meruisti portare, alleluia.
Resurrexit, sicut dixit, alleluia.
Ora pro nobis Deum, alleluia.

V. Gaude et laetare, Virgo Maria, alleluia.
R. Quia surrexit Dominus vere, alleluia.

Oremus: Deus, qui per resurrectionem Filii tui, Domini nostri Iesu Christi, mundum laetificare dignatus es: praesta, quaesumus; ut per eius Genetricem Virginem Mariam, perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum. Amen.`,
  },
  {
    id: 'nossa-senhora-do-carmo',
    theme: 'mary',
    title: 'Oração a Nossa Senhora do Carmo',
    portuguese:
      'Ó beatíssima Virgem Imaculada, beleza e esplendor do Carmelo, vós que olhais com particular bondade para quem veste o vosso bendito hábito, olhai benignamente também para mim e cobri-me com o manto da vossa materna proteção. Fortalecei a minha fraqueza com o vosso poder, iluminai as trevas da minha mente com a vossa sabedoria, aumentai em mim a fé, a esperança e a caridade. Adornai a minha alma de tais graças e virtudes, que seja sempre querida do vosso divino Filho e de vós. Assisti-me na vida, consolai-me na morte com a vossa amabilíssima presença e apresentai-me à Santíssima Trindade como vosso filho e servo devoto, para vos louvar e bendizer eternamente no Paraíso. Amém.',
  },
  {
    id: 'consagracao-aparecida',
    theme: 'mary',
    title: 'Consagração a Nossa Senhora Aparecida',
    portuguese:
      'Ó Maria Santíssima, pelos méritos de Nosso Senhor Jesus Cristo, em vossa querida imagem de Aparecida, espalhais inúmeros benefícios sobre todo o Brasil. Eu, embora indigno de pertencer ao número de vossos filhos e filhas, mas cheio do desejo de participar dos benefícios de vossa misericórdia, prostrado a vossos pés, consagro-vos o meu entendimento, para que sempre pense no amor que mereceis; consagro-vos a minha língua para que sempre vos louve e propague a vossa devoção; consagro-vos o meu coração, para que, depois de Deus, vos ame sobre todas as coisas. Recebei-me, ó Rainha incomparável, vós que o Cristo crucificado nos deu por Mãe, no ditoso número de vossos filhos e filhas; acolhei-me debaixo de vossa proteção; socorrei-me em todas as minhas necessidades, espirituais e temporais, sobretudo na hora de minha morte. Abençoai-me, ó celestial cooperadora, e com vossa poderosa intercessão, fortalecei-me em minha fraqueza, a fim de que, servindo-vos fielmente nesta vida, possa louvar-vos, amar-vos e dar-vos graças no céu, por toda eternidade. Assim seja!',
  },
  {
    id: 'ladainha-de-nossa-senhora',
    theme: 'mary',
    title: 'Ladainha de Nossa Senhora',
    portuguese: `Senhor, tende piedade de nós.
Cristo, tende piedade de nós.
Senhor, tende piedade de nós.
Cristo, ouvi-nos.
Cristo, atendei-nos.

Deus Pai do céu, tende piedade de nós.
Deus Filho, Redentor do mundo.
Deus Espírito Santo.
Santíssima Trindade, que sois um só Deus.

${litany('rogai por nós', 'Santa Maria, Santa Mãe de Deus, Santa Virgem das virgens, Mãe de Jesus Cristo, Mãe da Igreja, Mãe da misericórdia, Mãe da divina graça, Mãe da esperança, Mãe puríssima, Mãe castíssima, Mãe imaculada, Mãe intacta, Mãe amável, Mãe admirável, Mãe do bom conselho, Mãe do Criador, Mãe do Salvador, Virgem prudentíssima, Virgem venerável, Virgem digna de louvor, Virgem poderosa, Virgem clemente, Virgem fiel, Espelho da justiça, Sede da sabedoria, Causa da nossa alegria, Vaso espiritual, Vaso honorável, Vaso insigne de devoção, Rosa mística, Torre de Davi, Torre de marfim, Casa de ouro, Arca da aliança, Porta do céu, Estrela da manhã, Saúde dos enfermos, Refúgio dos pecadores, Conforto dos migrantes, Consoladora dos aflitos, Auxílio dos cristãos, Rainha dos anjos, Rainha dos patriarcas, Rainha dos profetas, Rainha dos apóstolos, Rainha dos mártires, Rainha dos confessores, Rainha das virgens, Rainha de todos os santos, Rainha concebida sem pecado original, Rainha assunta ao céu, Rainha do santíssimo Rosário, Rainha da família, Rainha da paz')}

Cordeiro de Deus, que tirais os pecados do mundo, perdoai-nos, Senhor.
Cordeiro de Deus, que tirais os pecados do mundo, ouvi-nos, Senhor.
Cordeiro de Deus, que tirais os pecados do mundo, tende piedade de nós.

V. Rogai por nós, Santa Mãe de Deus.
R. Para que sejamos dignos das promessas de Cristo.

Oremos: Senhor Deus, nós vos suplicamos que concedais aos vossos servos perpétua saúde de alma e de corpo; e que, pela gloriosa intercessão da bem-aventurada sempre Virgem Maria, sejamos livres da presente tristeza e gozemos da eterna alegria. Por Cristo, Senhor nosso. Amém.`,
    latin: `Kyrie, eleison.
Christe, eleison.
Kyrie, eleison.
Christe, audi nos.
Christe, exaudi nos.

Pater de caelis, Deus, miserere nobis.
Fili, Redemptor mundi, Deus.
Spiritus Sancte, Deus.
Sancta Trinitas, unus Deus.

${litany('ora pro nobis', 'Sancta Maria, Sancta Dei Genetrix, Sancta Virgo virginum, Mater Christi, Mater Ecclesiae, Mater misericordiae, Mater divinae gratiae, Mater spei, Mater purissima, Mater castissima, Mater inviolata, Mater intemerata, Mater amabilis, Mater admirabilis, Mater boni consilii, Mater Creatoris, Mater Salvatoris, Virgo prudentissima, Virgo veneranda, Virgo praedicanda, Virgo potens, Virgo clemens, Virgo fidelis, Speculum iustitiae, Sedes sapientiae, Causa nostrae laetitiae, Vas spirituale, Vas honorabile, Vas insigne devotionis, Rosa mystica, Turris Davidica, Turris eburnea, Domus aurea, Foederis arca, Ianua caeli, Stella matutina, Salus infirmorum, Refugium peccatorum, Solacium migrantium, Consolatrix afflictorum, Auxilium christianorum, Regina angelorum, Regina patriarcharum, Regina prophetarum, Regina apostolorum, Regina martyrum, Regina confessorum, Regina virginum, Regina sanctorum omnium, Regina sine labe originali concepta, Regina in caelum assumpta, Regina sacratissimi Rosarii, Regina familiae, Regina pacis')}

Agnus Dei, qui tollis peccata mundi, parce nobis, Domine.
Agnus Dei, qui tollis peccata mundi, exaudi nos, Domine.
Agnus Dei, qui tollis peccata mundi, miserere nobis.

V. Ora pro nobis, sancta Dei Genetrix.
R. Ut digni efficiamur promissionibus Christi.

Oremus: Concede nos famulos tuos, quaesumus, Domine Deus, perpetua mentis et corporis sanitate gaudere: et, gloriosa beatae Mariae semper Virginis intercessione, a praesenti liberari tristitia, et aeterna perfrui laetitia. Per Christum Dominum nostrum. Amen.`,
  },
  {
    id: 'lembrai-vos-sao-jose',
    theme: 'joseph',
    title: 'Lembrai-vos a São José',
    portuguese:
      'Lembrai-vos, ó puríssimo Esposo de Maria Virgem, ó meu doce Protetor São José, que jamais se ouviu dizer que alguém tivesse invocado a vossa proteção e implorado o vosso socorro, e não fosse por vós consolado. Com esta confiança venho à vossa presença, a vós fervorosamente me recomendo. Não desprezeis a minha súplica, ó Pai adotivo do Redentor, mas dignai-vos acolhê-la piedosamente. Amém.',
  },
  {
    id: 'salve-guardiao-do-redentor',
    theme: 'joseph',
    title: 'Salve, guardião do Redentor',
    portuguese: `Salve, guardião do Redentor
e esposo da Virgem Maria!
A vós, Deus confiou o seu Filho;
em vós, Maria depositou a sua confiança;
convosco, Cristo tornou-se homem.

Ó Bem-aventurado José, mostrai-vos pai também para nós
e guiai-nos no caminho da vida.
Alcançai-nos graça, misericórdia e coragem,
e defendei-nos de todo o mal. Amém.`,
    latin: `Salve, Redemptoris custos
et sponsus Mariae Virginis.
Tibi Deus suum Filium commisit;
in te Maria fiduciam suam reposuit;
tecum Christus vir factus est.

O beate Ioseph, etiam nobis monstra te esse patrem,
atque duc nos in vitae itinere.
Impetra nobis gratiam, misericordiam et animum,
et tuere nos ab omni malo. Amen.`,
  },
  {
    id: 'ladainha-de-sao-jose',
    theme: 'joseph',
    title: 'Ladainha de São José',
    portuguese: `Senhor, tende piedade de nós.
Cristo, tende piedade de nós.
Senhor, tende piedade de nós.
Cristo, ouvi-nos.
Cristo, atendei-nos.

Deus Pai do céu, tende piedade de nós.
Deus Filho, Redentor do mundo.
Deus Espírito Santo.
Santíssima Trindade, que sois um só Deus.

${litany('rogai por nós', 'Santa Maria, São José, Ilustre filho de Davi, Luz dos patriarcas, Esposo da Mãe de Deus, Guardião do Redentor, Casto guarda da Virgem, Sustentador do Filho de Deus, Zeloso defensor de Jesus Cristo, Servo de Cristo, Ministro da salvação, Chefe da Sagrada Família, José justíssimo, José castíssimo, José prudentíssimo, José fortíssimo, José obedientíssimo, José fidelíssimo, Espelho de paciência, Amante da pobreza, Modelo dos trabalhadores, Honra da vida de família, Guarda das virgens, Sustentáculo das famílias, Amparo nas dificuldades, Alívio dos miseráveis, Esperança dos doentes, Patrono dos exilados, Patrono dos aflitos, Patrono dos pobres, Patrono dos moribundos, Terror dos demônios, Protetor da santa Igreja')}

Cordeiro de Deus, que tirais os pecados do mundo, perdoai-nos, Senhor.
Cordeiro de Deus, que tirais os pecados do mundo, ouvi-nos, Senhor.
Cordeiro de Deus, que tirais os pecados do mundo, tende piedade de nós.

V. Ele constituiu-o senhor da sua casa.
R. E o fez príncipe de todos os seus bens.

Oremos: Ó Deus, que por inefável providência vos dignastes escolher São José para esposo de vossa Mãe Santíssima, concedei-nos que aquele que veneramos na terra como protetor mereçamos tê-lo no céu por intercessor. Vós que viveis e reinais pelos séculos dos séculos. Amém.`,
    latin: `Kyrie, eleison.
Christe, eleison.
Kyrie, eleison.
Christe, audi nos.
Christe, exaudi nos.

Pater de caelis, Deus, miserere nobis.
Fili, Redemptor mundi, Deus.
Spiritus Sancte, Deus.
Sancta Trinitas, unus Deus.

${litany('ora pro nobis', 'Sancta Maria, Sancte Ioseph, Proles David inclyta, Lumen Patriarcharum, Dei Genetricis Sponse, Custos Redemptoris, Custos pudice Virginis, Filii Dei nutricie, Christi defensor sedule, Serve Christi, Minister salutis, Almae Familiae praeses, Ioseph iustissime, Ioseph castissime, Ioseph prudentissime, Ioseph fortissime, Ioseph oboedientissime, Ioseph fidelissime, Speculum patientiae, Amator paupertatis, Exemplar opificum, Domesticae vitae decus, Custos virginum, Familiarum columen, Fulcimen in difficultatibus, Solacium miserorum, Spes aegrotantium, Patrone exsulum, Patrone afflictorum, Patrone pauperum, Patrone morientium, Terror daemonum, Protector sanctae Ecclesiae')}

Agnus Dei, qui tollis peccata mundi, parce nobis, Domine.
Agnus Dei, qui tollis peccata mundi, exaudi nos, Domine.
Agnus Dei, qui tollis peccata mundi, miserere nobis.

V. Constituit eum dominum domus suae.
R. Et principem omnis possessionis suae.

Oremus: Deus, qui ineffabili providentia beatum Ioseph sanctissimae Genetricis tuae sponsum eligere dignatus es, praesta, quaesumus, ut quem protectorem veneramur in terris, intercessorem habere mereamur in caelis. Qui vivis et regnas in saecula saeculorum. Amen.`,
  },
  {
    id: 'santos-anjos-da-guarda',
    theme: 'angels',
    title: 'Aos Santos Anjos da Guarda',
    portuguese:
      'Ó Deus, que por inefável providência vos dignais enviar os vossos santos Anjos para nos guardar, concedei aos que vos suplicam ser sempre defendidos pela sua proteção e gozar eternamente da sua companhia. Por Cristo, Senhor nosso. Amém.',
    latin:
      'Deus, qui ineffabili providentia sanctos Angelos tuos ad nostram custodiam mittere dignaris: largire supplicibus tuis; et eorum semper protectione defendi, et aeterna societate gaudere. Per Christum Dominum nostrum. Amen.',
  },
  {
    id: 'meu-anjo-da-guarda',
    theme: 'angels',
    title: 'Ação de graças ao Anjo da Guarda',
    portuguese:
      'Meu Anjo da Guarda, verdadeiro amigo, companheiro fiel e meu guia seguro, eu vos agradeço a incansável caridade, vigilância e paciência com que me tendes assistido e continuamente me assistis nas minhas necessidades espirituais e temporais. Peço-vos perdão dos desgostos que tantas vezes vos dei com a desobediência aos vossos amorosos conselhos, com a resistência às vossas salutares advertências e com o tão pouco proveito das vossas santas instruções. Continuai, eu vos peço, em toda a minha vida, a vossa bondosíssima proteção, para que eu possa convosco agradecer, bendizer e louvar por toda a eternidade o nosso comum Senhor. Amém.',
  },
  {
    id: 'visitai-senhor-esta-casa',
    theme: 'angels',
    title: 'Visitai, Senhor, esta casa',
    portuguese:
      'Visitai, Senhor, esta casa e afastai para longe dela todas as ciladas do inimigo; nela habitem os vossos santos Anjos, para nos guardar na paz, e a vossa bênção esteja sempre conosco. Por Cristo, Senhor nosso. Amém.',
    latin:
      'Visita, quaesumus, Domine, habitationem istam, et omnes insidias inimici ab ea longe repelle; Angeli tui sancti habitent in ea, qui nos in pace custodiant; et benedictio tua sit super nos semper. Per Christum Dominum nostrum. Amen.',
  },
];
