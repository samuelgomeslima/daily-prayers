import type { NovenaPart, NovenaText } from './types';

const PRAYERS = 'Our Father, Hail Mary and Glory Be.';
const RACCOLTA =
  'From the Raccolta, the official collection of indulgenced prayers of the Holy See, in the English edition of 1910.';
const THREE_HAIL_MARYS = 'Three Hail Marys.';

const FOR_THE_POPE: NovenaPart = {
  title: 'For the Pope and the Church',
  text: `O God, the shepherd and ruler of all the faithful, graciously look down upon thy servant, the Pope, whom thou hast chosen to be the pastor of thy Church; and grant him, we beseech thee, both by word and example, so to direct those over whom thou hast placed him, that together with the flock entrusted to his care, he may attain eternal life.

O God, our refuge and strength, who art the author of all holiness, listen to the pious prayers of thy Church, and grant that what we ask in faith we may effectually obtain. Through Christ our Lord. Amen.`,
};

const assumptionDay = (title: string, meditation: string, prayers: string[], praise: string) => ({
  title,
  text: [meditation, ...prayers.map((prayer) => `${prayer} ${THREE_HAIL_MARYS}`), praise].join(
    '\n\n',
  ),
});

const sevenSorrows = [
  `1. Pure spouse of most holy Mary, glorious Saint Joseph, the trouble and anguish of thy heart were great when, being in sore perplexity, thou wast minded to put away thy stainless spouse; yet was thy joy inexpressible when the Archangel revealed to thee the sublime mystery of the Incarnation.

By this thy sorrow and thy joy, we pray thee comfort our souls now and in their last pains with the consolation of a well-spent life, and a holy death like unto thy own, with Jesus and Mary at our side.`,
  `2. Most blessed Patriarch, glorious Saint Joseph, chosen to the office of father of the Word made man, the pain was keen that thou didst feel when thou didst see the Infant Jesus born in abject poverty; but thy pain was changed into heavenly joy when thou didst hear the harmony of angel choirs, and behold the glory of that night.

By this thy sorrow and thy joy, we pray thee obtain for us that, when the journey of our life is ended, we too may pass to that blessed land where we shall hear the angel chants, and rejoice in the bright light of heavenly glory.`,
  `3. O thou who wast ever most obedient in executing the law of God, glorious Saint Joseph, thy heart was pierced with pain when the precious Blood of the Infant Savior was shed at his circumcision; but with the name of Jesus new life and heavenly joy returned to thee.

By this thy sorrow and thy joy, obtain for us that, being freed, while we still live, from every vice, we too may cheerfully die with the sweet name of Jesus in our hearts and on our lips.`,
  `4. Most faithful Saint, glorious Saint Joseph, who wast admitted to take part in the redemption of man; the prophecy of Simeon foretelling the sufferings of Jesus and Mary caused thee a pang like that of death, but at the same time, by his prediction of the salvation and glorious resurrection of innumerable souls, filled thee with great joy.

By this thy sorrow and thy joy, help us with thy prayers to be of the number of those who, by the merits of Jesus and the intercession of his Virgin Mother, shall be partakers of the resurrection to glory.`,
  `5. Most watchful Guardian, glorious Saint Joseph, who wast so intimately familiar with the Incarnate Son of God, greatly thou didst toil to nurture and to serve the Son of the Most High, especially in the flight thou madest with him into Egypt; greatly also didst thou rejoice to have God himself always with thee, and to see the overthrow of the idols of Egypt.

By this thy sorrow and thy joy, obtain for us grace to keep far out of the reach of the enemy of our souls, by quitting all dangerous occasions, that so no idol of earthly affection may any longer occupy a place in our hearts, but that, being entirely devoted to the service of Jesus and Mary, we may live and die for them alone.`,
  `6. Angel on earth, glorious Saint Joseph, who didst so wonder to see the King of heaven obedient to thy bidding, the consolation thou hadst at his return from Egypt was disturbed by the fear of Archelaus, but nevertheless, being reassured by the angel, thou didst go back and dwell happily at Nazareth, in the company of Jesus and Mary.

By this thy sorrow and thy joy, obtain for us that, having our hearts freed from idle fears, we may enjoy the peace of a tranquil conscience, dwelling safely with Jesus and Mary, and dying at last in their arms.`,
  `7. Example of holy living, glorious Saint Joseph, when through no fault of thine thou didst lose Jesus, the Holy Child, thou didst search for him with great sorrow for three days, until with joy unspeakable thou didst find him, who was thy life, amidst the doctors in the Temple.

By this thy sorrow and thy joy, we pray thee with our whole hearts so to interpose always in our behalf, that we may never lose Jesus by mortal sin, and if we are at any time so wretched as to lose him, then we pray thee to aid us to seek him with unwearied sorrow until we find him, particularly in the hour of our death, that we may pass from this life to enjoy him for ever in heaven, there to sing with thee his divine mercies without end.`,
]
  .map((prayer) => `${prayer}\n\n${PRAYERS}`)
  .join('\n\n');

export const novenasInEnglish: Record<string, NovenaText> = {
  'saint-joseph': {
    source: `The seven sorrows and joys of Saint Joseph, which the Holy See recommended for the days of this novena. ${RACCOLTA}`,
    before: [{ title: 'The seven sorrows and joys of Saint Joseph', text: sevenSorrows }],
    after: [
      {
        title: 'Let us pray',
        text: `V. Pray for us, holy Joseph.
R. That we may be made worthy of the promises of Christ.

O God, who in thine ineffable providence didst vouchsafe to choose blessed Joseph to be the spouse of thy most holy Mother; grant, we beseech thee, that we may have him for our intercessor in heaven, whom on earth we venerate as our holy protector. Who livest and reignest, world without end. Amen.`,
      },
      { prayer: 'lembrai-vos-sao-jose' },
    ],
  },
  'holy-spirit': {
    source:
      'The hymn and the prayer are from the liturgy of Pentecost. The seven Glory Bes, to ask for the seven gifts, are in the Raccolta, the official collection of indulgenced prayers of the Holy See. Leo XIII asked the whole Church for this novena in 1897.',
    before: [
      {
        title: 'Come, O Creator Spirit',
        text: `Come, O Creator Spirit blest,
and in our souls take up thy rest;
come with thy grace and heavenly aid,
to fill the hearts which thou hast made.

Great Paraclete, to thee we cry,
O highest gift of God most high,
O fount of life, O fire of love,
and sweet anointing from above.

Thou in thy sevenfold gifts art known,
thee, finger of God’s hand, we own;
the promise of the Father thou,
who dost the tongue with power endow.

Kindle our senses from above,
and make our hearts o’erflow with love;
with patience firm and virtue high
the weakness of our flesh supply.

Far from us drive the foe we dread,
and grant us thy true peace instead;
so shall we not, with thee for guide,
turn from the path of life aside.

O may thy grace on us bestow
the Father and the Son to know,
and thee, through endless times confessed,
of both the eternal Spirit blest. Amen.`,
      },
      {
        title: 'For the seven gifts',
        text: 'Glory Be, seven times, to ask for the gifts of wisdom, understanding, counsel, fortitude, knowledge, piety and fear of the Lord.',
      },
    ],
    after: [{ prayer: 'vem-espirito-santo' }],
  },
  'sacred-heart': {
    source: RACCOLTA,
    before: [
      {
        title: 'Prayer to the Sacred Heart',
        text: `O Divine Heart of my Jesus, I adore thee with all the powers of my soul; I consecrate them to thee for ever, together with all my thoughts, my words, my works, and my whole self. I purpose to offer to thee, as far as I am able, acts of adoration, love, and glory, like unto those which thou dost offer to thine Eternal Father. I beseech thee, be thou the reparation for my transgressions, the protector of my life, my refuge and asylum in the hour of my death. By thy sighs, and by that sea of bitterness in which thou wast immersed for me throughout the whole course of thy mortal life, grant me true contrition for my sins, contempt of earthly things, an ardent longing for the glory of heaven, trust in thy infinite merits, and final perseverance in thy grace.

Heart of Jesus, all love, I offer thee these humble prayers for myself, and for all who unite with me in spirit to adore thee; vouchsafe, of thy infinite goodness, to receive and to answer them, and especially for that one of us who shall first end this mortal life. Sweet Heart of my Savior, pour down upon him, in the agony of death, thine inward consolations; place him in thy sacred wounds; cleanse him from every stain in that furnace of love, that so thou mayest open to him speedily the entrance into thy glory, there to intercede with thee for all those who yet tarry in their land of exile.

Most Holy Heart of my most loving Jesus, I purpose to renew these acts of adoration and these prayers for myself, miserable sinner that I am, as well as for all who are associated with me to adore thee, every moment while I live, down to the last instant of my life. I recommend to thee, my Jesus, the holy Church, thy well-beloved spouse, our own true Mother, the souls that undergo thy justice, all poor sinners, those who are in affliction, the dying, and all mankind; let not thy Blood be shed in vain for them; and, last of all, vouchsafe to receive my poor prayers for the relief of the souls in purgatory.`,
      },
      {
        title: 'To the Heart of Mary',
        text: `Most loving Heart of Mary, which, amongst the hearts of all creatures of God, art at once the most pure, most inflamed with love for Jesus, and most compassionate towards us poor sinners, gain for us from the Heart of Jesus our Redeemer all the graces which we ask of thee. Amen.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Let us pray',
        text: `V. Heart of Jesus, burning with love of us.
R. Inflame our hearts with love of thee.

Grant, we beseech thee, almighty God, that we who glory in the most Sacred Heart of thy well-beloved Son, and call to mind the chief benefits of his heavenly charity towards us, may be gladdened by the operation and the fruit of those graces in our souls. Through the same Christ our Lord. Amen.`,
      },
    ],
  },
  'saint-anthony': {
    source: RACCOLTA,
    before: [
      {
        title: 'Responsory of Saint Anthony',
        text: `If then you ask for miracles,
death, error, all calamities,
the leprosy and demons fly,
and health succeeds infirmities.

The sea obeys, and fetters break,
and lifeless limbs thou dost restore;
whilst treasures lost are found again,
when young or old thine aid implore.

All dangers vanish at thy prayer,
and direst need doth quickly flee.
Let those who know thy power proclaim,
let Paduans say: “These are of thee.”

The sea obeys...

To Father, Son, may glory be,
and Holy Ghost eternally.

The sea obeys...`,
      },
      {
        title: 'Petition',
        text: `To thee we have recourse, most powerful worker of miracles, in whose breast burned a sublime fire of charity towards God and the poor. To thee, who wast deemed worthy to hold in thy arms the Infant Jesus, who chose to be born poor, to thee, full of confidence, we betake ourselves, that thou mayest pray the good Jesus to have compassion on us in our great tribulations. Obtain for us the favor which we humbly implore.`,
      },
    ],
    after: [
      { text: PRAYERS },
      {
        title: 'Let us pray',
        text: `V. Pray for us, blessed Anthony.
R. That we may be made worthy of the promises of Christ.

O God, let the votive commemoration of blessed Anthony, thy confessor, be a source of joy to thy Church, that she may always be fortified with spiritual assistance, and deserve to enjoy eternal rewards. Through Christ our Lord. Amen.`,
      },
    ],
  },
  'our-lady-of-mount-carmel': {
    source: `${RACCOLTA} The Flos Carmeli is the ancient hymn of the Carmelite Order, translated from Latin.`,
    before: [{ prayer: 'nossa-senhora-do-carmo' }, { text: 'Three Hail Marys and one Glory Be.' }],
    after: [
      {
        title: 'Flos Carmeli',
        text: `Flower of Carmel,
vine blossom-laden,
splendor of heaven,
Virgin and Mother, none like to thee.

Mother most tender,
whom no man didst know,
on Carmel’s children
thy favors bestow,
Star of the sea.`,
      },
      {
        text: `V. Pray for us, O holy Mother of God.
R. That we may be made worthy of the promises of Christ.`,
      },
    ],
  },
  assumption: {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Hymn',
        text: `O Queen of all the virgin choir,
enthroned above the starry sky,
who with pure milk from thy own breast
thy own Creator didst supply.

What man hath lost in hapless Eve,
thy sacred womb to man restores;
thou to the sorrowing here beneath
hast opened heaven’s eternal doors.

Hail, O refulgent hall of light!
Hail, gate sublime of heaven’s high King!
Through thee redeemed to endless life,
thy praise let all the nations sing.

O Jesus, born of Virgin bright,
immortal glory be to thee;
praise to the Father infinite,
and Holy Ghost eternally. Amen.`,
      },
    ],
    days: [
      assumptionDay(
        'Mary was well prepared to die',
        'Let us meditate how glorious Mary was at the moment of her death, because in life she was so well prepared to die; first by reason of her ardent longing to see her God and to be again united to her Son; and next, by the unapproachable merit of her consummate perfection. Then, reflecting how different we are from Mary in our preparation for death, let us say:',
        [
          'Most holy Virgin, who in order to prepare thyself for a holy death didst live in continual desire of the beatific vision, take from us all vain desires for the frail things of earth.',
          'Most holy Virgin, who in order to prepare thyself for a holy death didst in life ever sigh to be united to thy Son Jesus, obtain for us fidelity to Jesus even unto death.',
          'Most holy Virgin, who, in preparation for a holy death, didst attain an unapproachable height of merit and of virtue, intercede for us that we may know that virtue and the grace of God alone will lead us to salvation.',
        ],
        'Let us now give praise to Mary, so prudent in preparing for death, and unite with the first of the nine choirs of angels who escorted her on her Assumption into heaven.',
      ),
      assumptionDay(
        'Mary was assisted by the apostles and her Son Jesus',
        'Let us meditate how glorious Mary was at her death, in that, according to the teaching of holy writers, she was comforted not only by the apostles and saints, but also by her dear Son Jesus; and whilst we contemplate the unspeakable joy which filled her soul, let us entreat her for ourselves:',
        [
          'Glorious Virgin, who for thy consolation didst merit to die in the blessed company of apostles and saints, obtain for us that when we breathe forth our souls we may feel thy presence and that of our holy patrons, assisting us.',
          'Glorious Virgin, who at the moment of thy death wast comforted by the sight of thy dear Son Jesus, pray for us, that at that awful moment we too may be comforted by receiving Jesus in the most holy Viaticum.',
          'Glorious Virgin, who didst surrender thy spirit into the arms of Jesus, assist us, that we also, in life and in death, may surrender our souls into the arms of Jesus, and that we may always desire that his most holy will be done.',
        ],
        'Come then, let us magnify the glory of Mary, assisted at her death by her Son Jesus and his apostles, with the second choir of the heavenly host.',
      ),
      assumptionDay(
        'Mary died of love',
        'Let us meditate how glorious holy Mary was in her death, because she died in a very ecstasy of the love of God; and desiring that we too may be strengthened by that holy fire of love, let us ask for her help.',
        [
          'Mary, most happy Virgin, who didst die of the vehemence of the love of God, make it thy care that in our hearts, as God wills, there be lit up this living fire of his love.',
          'Mary, most happy Virgin, who dying of divine love didst teach us what our love of God ought to be, pray for us, that we may never abandon our God in life or death.',
          'Mary, most happy Virgin, who in leaving this mortal life, by virtue of an ecstasy of love, didst make known the fire which ever burnt in thy heart, obtain for us at least a spark of that same fire, to give us true sorrow for our sins.',
        ],
        'Let us with the third choir of angels now exalt the ineffable glory of Mary, inflamed with the love of her God.',
      ),
      assumptionDay(
        'Mary was glorious in her body after death',
        'Let us meditate how glorious Mary was in her body after death, because it was adorned with marvelous splendor and majesty, and spread around an odor of sanctity, which was the very fragrance of Paradise, and because innumerable miracles were wrought at the sight of it. Then, thinking on our own misery, let us pray:',
        [
          'O Lady most pure, who by reason of thy virginal purity didst merit the glory of being so bright and so majestic in thy body after death, obtain for us the strength to detach ourselves from every spirit of impurity.',
          'O Lady most pure, who by reason of thy rare virtue didst from thy body spread around the sweetness of Paradise, make it thy care that we may edify our neighbor by our life, and never more by our bad example become a stumbling block to others.',
          'O Lady most pure, at the sight of whose holy body numberless bodily infirmities were cured, intercede for us, that by thy prayers all our spiritual ills may be healed.',
        ],
        'Come, let us rejoice in the glory given to the body of Mary, magnifying her with the fourth choir of angels.',
      ),
      assumptionDay(
        'Mary was glorious in her risen body',
        'Let us meditate how glorious Mary was after death, since by the power of the Most High her body, raised again to life, forthwith acquired the four gifts of brightness, agility, subtlety and impassibility; and filled with consolation at the excellence of her glory, let us invoke her:',
        [
          'O Lady exalted, who wast so gloriously raised to life again by thy God, help us so to live on earth, that we also may rise again like unto thee in the last judgment day.',
          'O Lady exalted, to whose risen body were given the gifts of brightness and subtlety, by reason of the bright example and humility of thy life on earth, pray for us, that all contempt of others may be taken from us; that so our souls, being freed from all self-love, may be adorned with humility.',
          'O Lady exalted, whose risen body was glorified by the gifts of agility and impassibility, by reason of thy spiritual zeal and patience while on earth, obtain for us courage valiantly to mortify our bodies, and patiently to curb all our disordered inclinations.',
        ],
        'Then let us render due praise to Mary, and magnify, with the fifth choir, the glory which adorned her risen body.',
      ),
      assumptionDay(
        'Mary was taken up to heaven',
        'Let us meditate how gloriously Mary was taken up to heaven, being escorted thither by many legions of the heavenly host and of blessed souls drawn by her merits out of purgatory; and rejoicing in that majestic triumph, let us with all humility offer to her our supplications:',
        [
          'Great Queen, who wast assumed so royally into the kingdom of eternal peace, obtain for us that all sordid, earthly thoughts be taken away from us, and our hearts be fixed upon the contemplation of the unchangeable happiness of heaven.',
          'Great Queen, who wast assumed to heaven amidst a company of the angelic hierarchy, obtain for us strength to overcome the wiles of all our enemies, and that we may lend a docile ear to the counsels of that good angel who continually assists and governs us.',
          'Great Queen, who wast assumed to heaven most gloriously, in the company of souls drawn by thy merits out of purgatory, free us from the slavery of sin, and make us worthy to praise thee for all eternity.',
        ],
        'Let us not cease to applaud the royal triumph of Mary; and uniting our homage with the sixth choir of angels, let us honor the singular glory of her Assumption into heaven.',
      ),
      assumptionDay(
        'Mary is Queen of the universe',
        'Let us meditate how glorious Mary is in heaven, because she is enthroned there as Queen of the universe, and is ever receiving homage and veneration from countless hosts of angels and of saints; and assisting at her royal throne, let us implore her aid:',
        [
          'Sovereign Queen of the universe, who for thy incomparable merit art raised to such high glory in the heavens, in thy pity look upon our miseries, and rule us with the gentle sway of thy protection.',
          'Sovereign Queen of the universe, who art ever receiving veneration and homage from all the heavenly host, accept, we pray thee, these our invocations, offered with such reverence as befits thy dignity and greatness.',
          'Sovereign Queen of the universe, by that glory which thou hast by reason of thy high place in heaven, vouchsafe to take us into the number of thy servants, and obtain for us grace that with quick and ready will we may faithfully keep the precepts of God our Lord.',
        ],
        'Let us take part in the joy of the angels praising Mary, and rejoice with the seventh choir, because we know that she is raised to the dignity of Queen of the universe.',
      ),
      assumptionDay(
        'Mary was crowned in heaven',
        'Let us meditate how glorious Mary is in heaven by reason of the royal crown wherewith her divine Son has crowned her, and for the full knowledge which she now has of the deep mysteries of God, past, present and to come; and full of veneration for the incomparable honor bestowed upon our Queen, let us have recourse to her and say:',
        [
          'Queen unrivaled, who in heaven above dost enjoy the high glory of being crowned by thy divine Son with a royal diadem, help us to share thy matchless virtues, and ask for us that, purified in heart, we may be made worthy to be crowned with thee in Paradise.',
          'Queen unrivaled, in the full knowledge granted thee of all things in heaven and on earth, for thy own glory’s sake obtain pardon for our past evil deeds, that we may never offend again by froward tongue or wanton thought.',
          'Queen unrivaled, whose desire it is to see men pure and clean of heart, that so they may be made worthy of thy God, obtain for us forgiveness of our sins, and help us, that all our looks, words and deeds may please his heavenly Majesty.',
        ],
        'Let us then purify our hearts, in order that we may be worthy to give praise to Mary; and let us add humble tokens of our love, rejoicing in union with the eighth choir.',
      ),
      assumptionDay(
        'Mary protects us from heaven',
        'Let us meditate how glorious Mary is in heaven by reason of her patronage of man, and for the power she has to aid him with great watchfulness in all his necessities; wherefore with lively confidence in the patronage of the very Mother of our God, let us implore her aid.',
        [
          'Mary, our most powerful patroness, whose glory it is in heaven to be the advocate of man, take us from the hands of the enemy and place us in the arms of our God and Creator.',
          'Mary, our most powerful patroness, who being in heaven the advocate of men wouldst that all men should be saved, make it thy care that none of us despair at the thought of our past relapses into sin.',
          'Mary, our most powerful patroness, who to fulfill thy office dost love to be continually invoked by men, obtain for us such true devotion that we may ever call upon thee in life, and above all at the awful moment of our death.',
        ],
        'Now with all our hearts let us celebrate the glories of Mary; and consoled at having her for our advocate in heaven, let us join in praising her with the ninth choir of angels.',
      ),
    ],
    after: [
      { prayer: 'ladainha-de-nossa-senhora' },
      {
        title: 'Let us pray',
        text: `V. The holy Mother of God is exalted.
R. Into the heavenly kingdom above the angel choirs.

We beseech thee, O Lord, to pardon the shortcomings of thy servants; that we who by our own works are not able to please thee, may be saved by the intercession of the Mother of thy Son, our Lord Jesus Christ.`,
      },
      FOR_THE_POPE,
    ],
  },
  'saint-michael': {
    source: `The salutations are those of the Angelic Crown, or Chaplet of Saint Michael, here with one of the nine choirs of angels each day. ${RACCOLTA}`,
    before: [
      {
        text: `V. O God, come to my assistance.
R. O Lord, make haste to help me.
Glory Be.`,
      },
    ],
    days: [
      ['With the Seraphim', 'the heavenly choir of the Seraphim, may it please God to make us worthy to receive into our hearts the fire of his perfect charity.'],
      ['With the Cherubim', 'the heavenly choir of the Cherubim, may God grant us grace to abandon the ways of sin, and follow the path of Christian perfection.'],
      ['With the Thrones', 'the sacred choir of the Thrones, may it please God to infuse into our hearts a true and earnest spirit of humility.'],
      ['With the Dominations', 'the heavenly choir of the Dominations, may it please God to grant us grace to have dominion over our senses, and to correct our depraved passions.'],
      ['With the Powers', 'the heavenly choir of the Powers, may God vouchsafe to keep our souls from the wiles and temptations of the devil.'],
      ['With the Virtues', 'the choir of the admirable celestial Virtues, may our Lord keep us from falling into temptations and deliver us from evil.'],
      ['With the Principalities', 'the heavenly choir of the Principalities, may it please God to fill our souls with the spirit of true and hearty obedience.'],
      ['With the Archangels', 'the heavenly choir of the Archangels, may it please God to grant us the gift of perseverance in the faith and in all good works, that we may thereby be enabled to attain unto the glory of Paradise.'],
      ['With all the Angels', 'the heavenly choir of the Angels, may God vouchsafe to grant that the holy angels may protect us during life, and after death may lead us into the everlasting glory of heaven.'],
    ].map(([title, text]) => ({
      title,
      text: `One Our Father and three Hail Marys.\n\nAt the intercession of Saint Michael and ${text} Amen.`,
    })),
    after: [
      {
        text: 'Four Our Fathers: to Saint Michael, to Saint Gabriel, to Saint Raphael and to our Guardian Angel.',
      },
      {
        title: 'Antiphon',
        text: `Michael, glorious Prince, chief and champion of the heavenly host, guardian of the souls of men, conqueror of the rebel angels, who art set over the palace of God, our worthy captain under Jesus Christ, endowed with superhuman excellence and virtue; vouchsafe to free us from every evil, who with full confidence have recourse to thee; and by thy powerful protection enable us to make progress every day in the faithful service of our God.`,
      },
      {
        title: 'Let us pray',
        text: `V. Pray for us, most blessed Michael, Prince of the Church of Jesus Christ.
R. That we may be made worthy of his promises.

Almighty and eternal God, who in thy own marvelous goodness and pity didst, for the common salvation of man, choose the glorious Archangel Michael to be the Prince of thy Church; make us worthy, we pray thee, to be delivered by his beneficent protection from all our enemies, that at the hour of our death no one of them may approach to harm us, and that by the same Archangel Michael we may be introduced into the presence of thy high and heavenly Majesty. Through the merits of Jesus Christ our Lord. Amen.`,
      },
      { prayer: 'sao-miguel-arcanjo' },
    ],
  },
  'saint-therese': {
    source:
      'The novena of the 24 Glory Bes, also called the rose novena, was spread by Father Putigan, a Jesuit, from 1925. It is a popular devotion. The final prayer is from the Roman Missal of 1962, translated from Latin for this app.',
    before: [
      {
        title: 'Prayer',
        text: `Holy Trinity, God the Father, God the Son, and God the Holy Spirit, I thank thee for all the blessings and favors thou hast showered upon the soul of thy servant Theresa of the Child Jesus, during the twenty-four years she spent here on earth, and in consideration of the merits of this thy most beloved Saint, I beseech thee to grant me this favor, if it is in accordance with thy most holy will and is not an obstacle to my salvation.`,
      },
      {
        text: 'Glory Be, twenty-four times, adding after each one: Saint Theresa of the Child Jesus, pray for us.',
      },
    ],
    after: [
      {
        title: 'Let us pray',
        text: `O Lord, who hast said: “Unless you become as little children, you shall not enter into the kingdom of heaven”; grant us, we beseech thee, so to follow the footsteps of the holy virgin Theresa in humility and simplicity of heart, that we may obtain everlasting rewards. Who livest and reignest, world without end. Amen.`,
      },
    ],
  },
  'guardian-angel': {
    source:
      'The Angel of God has had an indulgence of the Holy See since 1795. The second prayer is from an Italian prayer book of 1918, and the last one from the Roman Missal, for the memorial of the Holy Guardian Angels.',
    before: [{ prayer: 'anjo-da-guarda' }, { prayer: 'meu-anjo-da-guarda' }],
    after: [{ text: PRAYERS }, { prayer: 'santos-anjos-da-guarda' }],
  },
  'our-lady-of-aparecida': {
    source:
      'The act of consecration is the one that Pope Francis prayed at the Shrine of Aparecida, in Brazil, on 24 July 2013, as published by the Holy See.',
    before: [{ prayer: 'consagracao-aparecida' }, { text: THREE_HAIL_MARYS }],
    after: [
      { prayer: 'salve-rainha' },
      {
        text: `V. Our Lady of the Conception of Aparecida.
R. Pray for us.`,
      },
    ],
  },
  'immaculate-conception': {
    source: RACCOLTA,
    before: [
      { prayer: 'vem-espirito-santo' },
      {
        title: 'Preparatory prayer',
        text: `Virgin most pure, conceived without sin, all fair and stainless in thy Conception; glorious Mary, full of grace, Mother of my God, Queen of angels and of men, I humbly venerate thee as Mother of my Savior, who, though he was God, taught me by his own veneration, reverence, and obedience to thee, the honor and homage that are due to thee. Vouchsafe, I pray thee, to accept this novena which I dedicate to thee. Thou art the safe refuge of the penitent sinner; it is very fitting, then, that I should have recourse to thee. Thou art the Mother of compassion; then wilt thou surely be moved with pity for my many miseries. Thou art my best hope after Jesus; thou canst not but accept the loving confidence that I have in thee. Make me worthy to be called thy child, that so I may dare to cry unto thee: show thyself a mother.

Nine Hail Marys and one Glory Be.`,
      },
    ],
    days: [
      'Behold me at thy sacred feet, O Immaculate Virgin. I rejoice with thee, because from all eternity thou wast elected to be the Mother of the Eternal Word, and wast preserved stainless from the taint of original sin. I praise and bless the Most Holy Trinity, who poured out upon thy soul in thy Conception the treasure of that privilege. I humbly pray thee to obtain for me grace effectually to overcome the sad effects produced in my soul by original sin; make me wholly victorious over them, that I may never cease to love my God.',
      'Mary, unsullied lily of purity, I rejoice with thee, because from the first moment of thy Conception thou wast filled with grace, and hadst given unto thee the perfect use of reason. I thank and adore the ever blessed Trinity, who gave thee those high gifts. Behold me at thy feet overwhelmed with shame to see myself so poor in grace. O thou who wast filled full of heavenly grace, grant me a portion of that same grace, and make me a partaker in the treasures of thy Immaculate Conception.',
      'Mary, mystic rose of purity, I rejoice with thee at the glorious triumph thou didst gain over the serpent by thy Immaculate Conception, in that thou wast conceived without original sin. I thank and praise with my whole heart the ever blessed Trinity, who granted thee that glorious privilege; and I pray thee to obtain for me courage to overcome every snare of the great enemy, and never to stain my soul with mortal sin. Be thou always mine aid, and enable me with thy protection to obtain the victory over all the enemies of man’s eternal welfare.',
      'Mary Immaculate Virgin, mirror of holy purity, I rejoice exceedingly to see how from thy Immaculate Conception there were infused into thy soul the most sublime and perfect virtues with all the gifts of the most Holy Spirit. I thank and praise the ever blessed Trinity who bestowed upon thee these high privileges, and I beseech thee, gracious Mother, obtain for me grace to practice every Christian virtue, and so to become worthy to receive the gifts and graces of the Holy Spirit.',
      'Mary, bright moon of purity, I congratulate thee in that the mystery of thy Immaculate Conception was the beginning of salvation to the human race, and was the joy of the whole world. I thank and bless the ever blessed Trinity who did so magnify and glorify thy person. I entreat thee to obtain for me grace so to profit by the death and passion of thy dear Son, that his Precious Blood may not have been shed upon the Cross for me in vain, but that after a holy life I may be saved.',
      'Mary Immaculate, brilliant star of purity, I rejoice with thee, because thy Immaculate Conception brought exceeding joy to all the angels of Paradise. I thank and bless the ever blessed Trinity, who enriched thee with this privilege. Enable me also one day to take part in this heavenly joy, praising and blessing thee in the company of angels, world without end. Amen.',
      'Mary Immaculate, rising morn of purity, I rejoice with thee, and I am filled with admiration at beholding thee confirmed in grace and rendered sinless from the first moment of thy Conception. I thank and praise the ever blessed Trinity, who elected thee alone from all mankind for this special privilege. Holiest Virgin, obtain for me so entire and lasting a hatred of sin, the worst of all evils, that I may rather die than ever again commit a mortal sin.',
      'Mary, Virgin, sun without stain, I congratulate thee and I rejoice with thee, because God gave thee in thy Conception a greater and more abundant grace than he gave to all his angels and his saints together, even when their merits were most exalted. I thank and admire the immense beneficence of the ever blessed Trinity, who hath dispensed to thee alone this privilege. Enable me too to correspond with the grace of God, and never more to receive it in vain; change my heart, and help me to begin in earnest a new life.',
      'Immaculate Mary, living light of holiness, model of purity, Virgin and Mother, as soon as thou wast conceived, thou didst profoundly adore thy God, giving him thanks, because by means of thee the ancient curse was blotted out, and blessing was again come upon the sinful sons of Adam. Let this blessing kindle in my heart love towards God; and do thou inflame my heart still more and more, that I may ever love him constantly on earth, and afterwards eternally enjoy him in heaven, there to thank and praise him more and more fervently for all the wondrous privileges conferred on thee, and to rejoice with thee for thy high crown of glory.',
    ].map((text) => ({ text })),
    after: [
      {
        title: 'Tota pulchra',
        text: `V. All fair art thou, O Mary.
R. All fair art thou, O Mary.
V. The original stain is not in thee.
R. The original stain is not in thee.
V. Thou art the glory of Jerusalem.
R. Thou art the joy of Israel.
V. Thou art the honor of our people.
R. Thou art the advocate of sinners.
V. O Mary.
R. O Mary.
V. Virgin most prudent.
R. Mother most clement.
V. Pray for us.
R. Intercede for us with our Lord Jesus Christ.`,
      },
      {
        title: 'Let us pray',
        text: `V. In thy Conception, O Virgin, thou wast immaculate.
R. Pray for us to the Father, whose Son was born of thee.

O God, who through the Immaculate Conception of a Virgin didst prepare a worthy dwelling place for thy Son, we beseech thee, who by the death of that Son, foreseen by thee, didst preserve her from all stain of sin, to grant that by her intercession we also may be purified, and so may come to thee.`,
      },
      FOR_THE_POPE,
    ],
  },
  christmas: {
    source:
      'The antiphons of each day are from the liturgy of Advent, with the seven O Antiphons on December 17 to 23, translated from Latin for this app. The invocations and the final prayer are from the devotion to the Holy Childhood in the Raccolta, the official collection of indulgenced prayers of the Holy See (English edition of 1910).',
    before: [
      {
        text: `V. The Lord, the King who is to come.
R. O come, let us adore him.`,
      },
    ],
    days: [
      ['Drop down dew', 'Drop down dew, ye heavens, from above, and let the clouds rain the Just One; let the earth be opened and bud forth a Savior.'],
      ['O Wisdom', 'O Wisdom, who camest out of the mouth of the Most High, reaching from end to end and ordering all things mightily and sweetly: come and teach us the way of prudence.'],
      ['O Adonai', 'O Adonai, and Leader of the house of Israel, who didst appear to Moses in the flame of the burning bush, and didst give unto him the law on Sinai: come and with an outstretched arm redeem us.'],
      ['O Root of Jesse', 'O Root of Jesse, who standest for an ensign of the people, before whom kings shall keep silence, and unto whom the nations shall make their supplication: come to deliver us, and tarry not.'],
      ['O Key of David', 'O Key of David, and Scepter of the house of Israel, who openest and no man shutteth, who shuttest and no man openeth: come and bring forth from the prison the captive who sitteth in darkness and in the shadow of death.'],
      ['O Dayspring', 'O Dayspring, Brightness of the light eternal, and Sun of justice: come and enlighten them that sit in darkness and in the shadow of death.'],
      ['O King of the nations', 'O King of the nations and their desire, the cornerstone who makest both one: come and save man, whom thou didst make out of clay.'],
      ['O Emmanuel', 'O Emmanuel, our King and Lawgiver, the expected of the nations and their Savior: come to save us, O Lord our God.'],
      ['Today you shall know', 'Today you shall know that the Lord will come and save us, and in the morning you shall see his glory.'],
    ].map(([title, text]) => ({ title, text })),
    after: [
      { prayer: 'magnificat' },
      {
        title: 'To the Child Jesus',
        text: `Jesus, sweetest Child, who didst come down from the bosom of the Father for our salvation, who wast conceived by the Holy Spirit, who didst not abhor the Virgin’s womb, and, the Word made flesh, didst take upon thee the form of a servant, have mercy upon us. Hail Mary.

Jesus, sweetest Child, who, through thy Virgin Mother, didst visit Saint Elizabeth, and fill thy forerunner the holy Baptist with the Holy Spirit, sanctifying him whilst yet in his mother’s womb, have mercy upon us. Hail Mary.

Jesus, sweetest Child, who, shut up for nine months in thy Mother’s womb, wast looked for with eager expectation by Mary and by Joseph, and wast offered to God the Father for the salvation of the world, have mercy upon us. Hail Mary.`,
      },
      {
        title: 'Let us pray',
        text: `Almighty and everlasting God, Lord of heaven and earth, who dost reveal thyself to little ones; grant, we beseech thee, that we, duly honoring the holy mysteries of thy Son, the Infant Jesus, and daily imitating him in our lives, may come to the kingdom of heaven promised by thee to little children. Through the same Christ our Lord. Amen.`,
      },
    ],
  },
};
