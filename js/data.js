window.CoronaOmbra = window.CoronaOmbra || {};

window.CoronaOmbra.DATA = {
  SEASONS: ['Primavera', 'Estate', 'Autunno', 'Inverno'],

  INDOLI: [
    { id: 'Statista', name: 'Statista', desc: 'Equilibrio diplomatico, bonus Consenso (+1/stagione) e negoziati.' },
    { id: 'Seduttore', name: 'Seduttore', desc: 'Fascino magnetico: +Affetto nei dialoghi, bonus nell\'Harem.' },
    { id: 'Guerriero', name: 'Guerriero', desc: 'Forza militare superiore (+15% efficacia in battaglia) e rispetto dei generali.' },
    { id: 'Manipolatore', name: 'Manipolatore', desc: 'Maestria nell\'intrigo: +20% successo nel scoprire menzogne e segreti.' },
    { id: 'Tiranno', name: 'Tiranno', desc: 'Il Timore cresce più rapidamente e riduce le rivolte, ma il Consenso fatica.' }
  ],

  SOVEREIGN_APPEARANCE: {
    skins: [
      { id: 'avorio', name: 'Avorio Pallido', hex: '#e8d5c4', shadow: '#bfa28c' },
      { id: 'olivastro', name: 'Olivastro Imperiale', hex: '#cfa582', shadow: '#9c7150' },
      { id: 'ambrato', name: 'Ambrato Caldo', hex: '#b07b54', shadow: '#7d5031' },
      { id: 'ebano', name: 'Ebano Scuro', hex: '#6e4736', shadow: '#472a1e' }
    ],
    hairs: [
      { id: 'corto_regale', name: 'Taglio Regale' },
      { id: 'lungo_mosso', name: 'Chioma Fluente' },
      { id: 'rasato_guerriero', name: 'Rasato Marziale' },
      { id: 'ciuffo_ribelle', name: 'Ciuffo Ribelle' }
    ],
    hairColors: [
      { id: 'corvino', name: 'Nero Corvino', hex: '#141218' },
      { id: 'castano', name: 'Castano Scuro', hex: '#3d281e' },
      { id: 'oro', name: 'Oro Antico', hex: '#c8a24b' },
      { id: 'argento', name: 'Argento Cinereo', hex: '#b7bcc4' }
    ],
    marks: [
      { id: 'nessuno', name: 'Volto Pulito' },
      { id: 'cicatrice', name: 'Cicatrice sull\'Occhio' },
      { id: 'barba_corta', name: 'Barba Curata' },
      { id: 'barba_cicatrice', name: 'Barba e Cicatrice' }
    ]
  },

  OUTFITS: {
    // Sovrano
    regenza_giovanile: {
      id: 'regenza_giovanile',
      name: 'Veste Giovanile di Reggenza',
      category: 'sovrano',
      styleTag: 'elegante',
      desc: 'Tunica cremisi e oro adatta a un giovane erede sotto tutela.',
      effects: { consenso: 1, timore: 0, affettoBonus: 2 }
    },
    armatura_imperiale: {
      id: 'armatura_imperiale',
      name: 'Armatura da Battaglia Imperiale',
      category: 'sovrano',
      styleTag: 'marziale',
      desc: 'Piastre d\'acciaio brunito e mantello scarlatto. Incute timore e forza.',
      effects: { consenso: -1, timore: 3, esercitoBonus: 10 }
    },
    gala_corte: {
      id: 'gala_corte',
      name: 'Abito di Gala / Corte',
      category: 'sovrano',
      styleTag: 'elegante',
      desc: 'Velluto nero ricamato in filo d\'oro. Esalta autorità e diplomazia.',
      effects: { consenso: 3, timore: 1, affettoBonus: 3 }
    },
    veste_notturna: {
      id: 'veste_notturna',
      name: 'Veste Notturna / Camera',
      category: 'sovrano',
      styleTag: 'audace',
      desc: 'Seta scura slacciata. Ideale per l\'alcova e gli incontri intimi.',
      effects: { consenso: -2, timore: -1, affettoBonus: 6 }
    },
    mantello_ombra: {
      id: 'mantello_ombra',
      name: 'Mantello dell\'Ombra',
      category: 'sovrano',
      styleTag: 'ombra',
      desc: 'Cappa da cospiratore. Favorisce spionaggio e interrogatori.',
      effects: { consenso: 0, timore: 2, intrigoBonus: 15 }
    },

    // Personaggi: Potere / Parata / Onore
    gala_imperiale: {
      id: 'gala_imperiale',
      name: 'Abito di Gala Imperiale',
      category: 'potere',
      styleTag: 'elegante',
      desc: 'Veste ricamata d\'oro e porpora. Aumenta prestigio e dignità.',
      effects: { affetto: 6, lealta: 5, timore: -2, prestigio: 8, scandaloRisk: 0 }
    },
    uniforme_elite: {
      id: 'uniforme_elite',
      name: 'Uniforme d\'Élite / Parata',
      category: 'potere',
      styleTag: 'marziale',
      desc: 'Insegne militari lucide e spallacci dorati. Rafforza disciplina e lealtà.',
      effects: { affetto: 2, lealta: 8, timore: 2, prestigio: 6, scandaloRisk: 0 }
    },
    veste_consiglio: {
      id: 'veste_consiglio',
      name: 'Toga Solenne del Consiglio',
      category: 'potere',
      styleTag: 'elegante',
      desc: 'Abito sobrio e autorevole per ministri e dame di alto rango.',
      effects: { affetto: 3, lealta: 6, timore: 0, prestigio: 5, scandaloRisk: 0 }
    },

    // Personaggi: Seduzione / Cortigiana / Alcova
    seta_scarlatta: {
      id: 'seta_scarlatta',
      name: 'Veli di Seta Scarlatta',
      category: 'seduzione',
      styleTag: 'audace',
      desc: 'Seta leggera e drappeggi audaci. Accende la passione ma può destare scandalo.',
      effects: { affetto: 8, lealta: 0, timore: 1, prestigio: -2, scandaloRisk: 18 }
    },
    veste_alcova: {
      id: 'veste_alcova',
      name: 'Veste d\'Alcova Notturna',
      category: 'seduzione',
      styleTag: 'audace',
      desc: 'Tessuto intimo e provocante. Massimo fascino in privato, scandalo a corte.',
      effects: { affetto: 10, lealta: -2, timore: 3, prestigio: -5, scandaloRisk: 30 }
    },
    gala_seducente: {
      id: 'gala_seducente',
      name: 'Abito da Ricevimento Audace',
      category: 'seduzione',
      styleTag: 'audace',
      desc: 'Taglio scollato ma regale: seduce i presenti e provoca gelosie tra rivali.',
      effects: { affetto: 6, lealta: 2, timore: 0, prestigio: 3, scandaloRisk: 12 }
    },

    // Personaggi: Disagio / Umiliazione / Subordinazione
    veste_servitore: {
      id: 'veste_servitore',
      name: 'Veste Dimessa da Servitore',
      category: 'disagio',
      styleTag: 'umile',
      desc: 'Panno grezzo e sbiadito. Umilia i nobili e abbatte l\'orgoglio.',
      effects: { affetto: -10, lealta: -8, timore: 10, prestigio: -8, scandaloRisk: 8 }
    },
    cerimonia_rigida: {
      id: 'cerimonia_rigida',
      name: 'Abito Rigido e Scomodo',
      category: 'disagio',
      styleTag: 'rigido',
      desc: 'Busto stretto e colletto alto: mette a disagio in udienza e genera risentimento.',
      effects: { affetto: -6, lealta: -4, timore: 6, prestigio: 1, scandaloRisk: 5 }
    },
    penitente_catene: {
      id: 'penitente_catene',
      name: 'Veste da Penitente e Catenelle',
      category: 'disagio',
      styleTag: 'umile',
      desc: 'Saio grigio con ceppi ai polsi. Massima sottomissione e timore puro.',
      effects: { affetto: -18, lealta: -14, timore: 18, prestigio: -12, scandaloRisk: 15 }
    }
  },

  LOCATIONS: [
    { id: 'camera', name: 'Camera del Sovrano', public: false, mood: 'intimo', desc: 'Le tue stanze private, sorvegliate da drappi pesanti e ombre.' },
    { id: 'alcova', name: 'Alcova Imperiale', public: false, mood: 'sensuale', desc: 'Luce di candele, cuscini di velluto e profumo d\'incenso.' },
    { id: 'giardini', name: 'Giardini Pensili', public: true, mood: 'crepuscolo', desc: 'Cipressi, fontane silenziose e sguardi indiscreti tra le siepi.' },
    { id: 'terme', name: 'Terme di Ossidiana', public: false, mood: 'vapore', desc: 'Acque calde e vapore denso: difficile nascondere ciò che si indossa.' },
    { id: 'citta', name: 'Vicoli della Città', public: true, mood: 'noir', desc: 'Pietra bagnata, taverne e orecchie pronte a vendere voci.' },
    { id: 'consiglio', name: 'Sala del Consiglio', public: true, mood: 'solenne', desc: 'Tavolo d\'ebano e sguardi severi dei ministri e generali.' },
    { id: 'segrete', name: 'Tribunale & Segrete', public: false, mood: 'cupo', desc: 'Torce tremolanti, ferro freddo e confessioni strappate.' }
  ],

  INITIAL_HAREM_ROOMS: [
    { id: 'giardino_inverno', name: 'Giardino d\'Inverno', prox: 2, level: 1, maxLevel: 3, desc: 'Serra vetrata con fiori esotici.', occupantId: null },
    { id: 'padiglione_rosa', name: 'Padiglione della Rosa', prox: 1, level: 2, maxLevel: 3, desc: 'Adiacente alla Camera del Sovrano. Lusso e intimità.', occupantId: 'imperatrice_elena' },
    { id: 'terme_private', name: 'Terme Private', prox: 2, level: 1, maxLevel: 3, desc: 'Vasche riscaldate e mosaici d\'oro.', occupantId: null },

    { id: 'ala_avorio', name: 'Ala d\'Avorio', prox: 1, level: 1, maxLevel: 3, desc: 'Stanza luminosa affacciata sul cortile interno.', occupantId: 'cortigiana_miranda' },
    { id: 'camera_sovrano', name: 'CAMERA DEL SOVRANO', prox: 0, level: 2, maxLevel: 3, desc: 'Il cuore del potere dinastico. Da qui controlli ogni ala.', occupantId: 'SOVEREIGN', isSovereign: true },
    { id: 'loggia_sospiri', name: 'Loggia dei Sospiri', prox: 1, level: 2, maxLevel: 3, desc: 'Passaggio segreto diretto verso le tue stanze.', occupantId: 'cortigiana_selene' },

    { id: 'cella_ombra', name: 'Cella d\'Ombra', prox: 3, level: 1, maxLevel: 3, desc: 'Ala isolata per dame cadute in disgrazia o sorvegliate.', occupantId: null },
    { id: 'sala_specchi', name: 'Sala degli Specchi', prox: 1, level: 1, maxLevel: 3, desc: 'Stanza di rappresentanza e musica.', occupantId: null },
    { id: 'quartieri_servitu', name: 'Quartieri Servitù', prox: 3, level: 1, maxLevel: 3, desc: 'Alloggi discreti per cameriere e personale.', occupantId: 'cameriera_clara' }
  ],

  INITIAL_KINGDOMS: [
    { id: 'valcorvo', name: 'Ducato di Valcorvo', status: 'ostile', relation: -35, strength: 85, wealth: 65, x: 135, y: 105, neighbors: ['aurelia', 'thalassia'], princess: 'Lady Morgana di Valcorvo', structures: [], garrison: 0 },
    { id: 'aurelia', name: 'Principato di Aurelia', status: 'neutrale', relation: 10, strength: 70, wealth: 90, x: 350, y: 80, neighbors: ['valcorvo', 'ferroscuro', 'solaria'], princess: 'Principessa Lavinia d\'Aurelia', structures: [], garrison: 0 },
    { id: 'ferroscuro', name: 'Marchesato di Ferroscuro', status: 'ostile', relation: -45, strength: 110, wealth: 55, x: 585, y: 95, neighbors: ['aurelia', 'steppe_rosse'], princess: 'Contessa Astrid di Ferroscuro', structures: [], garrison: 0 },
    { id: 'thalassia', name: 'Repubblica di Thalassia', status: 'neutrale', relation: 20, strength: 60, wealth: 120, x: 115, y: 235, neighbors: ['valcorvo', 'vesperia'], princess: 'Dogaressa Bianca Contarini', structures: [], garrison: 0 },
    { id: 'solaria', name: 'Regno di Solaria', status: 'alleato', relation: 65, strength: 95, wealth: 100, x: 540, y: 225, neighbors: ['aurelia', 'steppe_rosse', 'cinderfall'], princess: 'Principessa Aurelia di Solaria', structures: ['emporio'], garrison: 10 },
    { id: 'vesperia', name: 'Granducato di Vesperia', status: 'neutrale', relation: 5, strength: 75, wealth: 80, x: 165, y: 360, neighbors: ['thalassia', 'bruma'], princess: 'Duchessa Beatrice di Vesperia', structures: [], garrison: 0 },
    { id: 'aethel', name: 'Città Sacra di Aethel', status: 'neutrale', relation: 15, strength: 55, wealth: 95, x: 360, y: 315, neighbors: ['vesperia', 'bruma', 'cinderfall'], princess: 'Vestale Claudia di Aethel', structures: [], garrison: 0 },
    { id: 'steppe_rosse', name: 'Khanato delle Steppe', status: 'ostile', relation: -55, strength: 130, wealth: 60, x: 710, y: 195, neighbors: ['ferroscuro', 'solaria'], princess: 'Altani delle Steppe', structures: [], garrison: 0 },
    { id: 'bruma', name: 'Lega di Bruma', status: 'neutrale', relation: -10, strength: 80, wealth: 75, x: 345, y: 415, neighbors: ['vesperia', 'aethel', 'cinderfall'], princess: 'Lady Isolde di Bruma', structures: [], garrison: 0 },
    { id: 'cinderfall', name: 'Principato di Cinderfall', status: 'ostile', relation: -30, strength: 100, wealth: 85, x: 615, y: 375, neighbors: ['solaria', 'aethel', 'bruma'], princess: 'Principessa Valeria di Cinderfall', structures: [], garrison: 0 }
  ],

  TERRITORY_STRUCTURES: [
    { id: 'caserma', name: 'Caserma Imperiale', cost: 110, desc: '+15 Difesa territorio, +8 Esercito a stagione, riduce rischio contrattacchi.' },
    { id: 'emporio', name: 'Emporio Mercantile', cost: 100, desc: '+22 Tesoro a stagione e migliora relazioni commerciali.' },
    { id: 'albergo', name: 'Albergo & Posta', cost: 85, desc: '+2 Consenso, raccoglie voci dai confini (+Spionaggio).' }
  ],

  CAPITAL_UPGRADES: [
    { id: 'caserme_cap', name: 'Caserme della Guardia', repeatable: true, baseCost: 90, desc: '+18 Esercito immediato e +5 difesa capitale per livello.' },
    { id: 'esattorie', name: 'Esattorie Imperiali', repeatable: true, baseCost: 100, desc: '+18 Tesoro ogni stagione per livello (rischio corruzione se non sorvegliate).' },
    { id: 'ministeri', name: 'Uffici dei Ministeri', repeatable: true, baseCost: 110, desc: '+2 Stabilità a stagione e riduce costi editti per livello.' },
    { id: 'padiglioni_harem', name: 'Padiglioni dell\'Harem', repeatable: true, baseCost: 95, desc: '+2 Felicità Harem e +3% probabilità eredi per livello.' },
    { id: 'accademia_guerra', name: 'Accademia Militare', repeatable: false, baseCost: 220, desc: '+25% potenza d\'attacco delle Legioni.' },
    { id: 'accademia_ombra', name: 'Accademia dell\'Ombra', repeatable: false, baseCost: 200, desc: 'Riduce di 1 stagione i cooldown di spionaggio e aumenta scoperta menzogne.' },
    { id: 'monumento_trionfo', name: 'Arco del Trionfo Nero', repeatable: false, baseCost: 240, desc: '+10 Consenso, +8 Timore e +1 Stabilità per stagione.' }
  ],

  TECH_TREE: [
    { id: 'catasto', name: 'Catasto Imperiale', branch: 'Amministrazione', cost: 140, desc: '+20% entrate fiscali senza aumentare il malcontento.' },
    { id: 'burocrazia_ferrea', name: 'Burocrazia Ferrea', branch: 'Amministrazione', cost: 180, desc: 'Dimezza le perdite di Stabilità dagli scandali.' },
    { id: 'falange_nera', name: 'Falange Nera', branch: 'Guerra', cost: 160, desc: '+20 Esercito e -25% perdite nelle campagne militari.' },
    { id: 'macchine_assedio', name: 'Macchine d\'Assedio', branch: 'Guerra', cost: 210, desc: '+30% efficacia contro regni fortificati.' },
    { id: 'cifrario_ombra', name: 'Cifrario dell\'Ombra', branch: 'Ombra', cost: 150, desc: 'Le spie scoprono automaticamente un indizio extra per stagione.' },
    { id: 'rete_informatori', name: 'Rete di Informatori', branch: 'Ombra', cost: 200, desc: 'I testimoni negli incontri segreti costano la metà per essere zittiti.' }
  ],

  TAX_EDICTS: [
    { id: 'leggere', name: 'Tasse Leggere', taxMult: 0.7, consensoDelta: 3, stabilitaDelta: 1, desc: 'Popolo soddisfatto, entrate ridotte.' },
    { id: 'equilibrate', name: 'Tasse Equilibrate', taxMult: 1.0, consensoDelta: 0, stabilitaDelta: 0, desc: 'Bilancio ordinario dell\'Impero.' },
    { id: 'schiaccianti', name: 'Tasse Schiaccianti', taxMult: 1.45, consensoDelta: -4, stabilitaDelta: -2, desc: 'Casse piene, ma cresce l\'odio nelle strade.' }
  ],

  INITIAL_CHARACTERS: [
    {
      id: 'madre_livia',
      name: 'Madre Imperatrice Livia',
      role: 'Reggente',
      group: 'famiglia',
      gender: 'F',
      age: 38,
      skin: 'avorio',
      hair: 'raccolto_regale',
      hairColor: 'corvino',
      outfit: 'gala_imperiale',
      lealta: 55,
      affetto: 60,
      timore: 15,
      ambizione: 88,
      traits: ['Calcolatrice', 'Protettiva', 'Orgogliosa'],
      likes: 'elegante',
      dislikes: 'umile',
      secret: 'Trama per prolungare la Reggenza oltre i 18 anni.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Ha assunto la reggenza alla morte di tuo padre.']
    },
    {
      id: 'tutrice_valeria',
      name: 'Tutrice Valeria',
      role: 'Tutrice Imperiale',
      group: 'famiglia',
      gender: 'F',
      age: 31,
      skin: 'olivastro',
      hair: 'caschetto_severo',
      hairColor: 'castano',
      outfit: 'veste_consiglio',
      lealta: 65,
      affetto: 48,
      timore: 20,
      ambizione: 62,
      traits: ['Colta', 'Severa', 'Diffidente'],
      likes: 'elegante',
      dislikes: 'audace',
      secret: 'Mantiene corrispondenza cifrata con il Principato di Aurelia.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Ti istruisce nelle arti del governo e della storia.']
    },
    {
      id: 'visir_corvino',
      name: 'Lord Corvino',
      role: 'Gran Visir',
      group: 'consiglio',
      councilRole: 'visir',
      gender: 'M',
      age: 46,
      skin: 'avorio',
      hair: 'corto_regale',
      hairColor: 'argento',
      outfit: 'veste_consiglio',
      lealta: 42,
      affetto: 30,
      timore: 25,
      ambizione: 85,
      traits: ['Avaro', 'Eloquente'],
      likes: 'elegante',
      dislikes: 'umile',
      secret: 'Sottrae monete d\'oro dalle esattorie imperiali.',
      secretKnown: false,
      corrupt: true,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Nominato Gran Visir durante la reggenza.']
    },
    {
      id: 'generale_draco',
      name: 'Generale Draco',
      role: 'Maresciallo',
      group: 'consiglio',
      councilRole: 'maresciallo',
      gender: 'M',
      age: 42,
      skin: 'ambrato',
      hair: 'rasato_guerriero',
      hairColor: 'corvino',
      outfit: 'uniforme_elite',
      lealta: 68,
      affetto: 40,
      timore: 30,
      ambizione: 60,
      traits: ['Brutale', 'Onorevole', 'Diretto'],
      likes: 'marziale',
      dislikes: 'audace',
      secret: 'Ha giustiziato un capitano innocente per coprire una ritirata.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Guida le legioni imperiali ai confini.']
    },
    {
      id: 'spia_vespa',
      name: 'Maestro Vespa',
      role: 'Maestro delle Spie',
      group: 'consiglio',
      councilRole: 'spie',
      gender: 'M',
      age: 35,
      skin: 'olivastro',
      hair: 'ciuffo_ribelle',
      hairColor: 'corvino',
      outfit: 'mantello_ombra',
      lealta: 72,
      affetto: 35,
      timore: 40,
      ambizione: 55,
      traits: ['Enigmatico', 'Incorruttibile'],
      likes: 'ombra',
      dislikes: 'elegante',
      secret: 'Conosce i passaggi segreti dietro ogni specchio dell\'Harem.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Serve la Corona nell\'ombra.']
    },
    {
      id: 'imperatrice_elena',
      name: 'Imperatrice Elena',
      role: 'Imperatrice (Solaria)',
      group: 'harem',
      haremRank: 'Imperatrice',
      bondType: 'Alleanza',
      kingdomId: 'solaria',
      gender: 'F',
      age: 17,
      skin: 'avorio',
      hair: 'lungo_mosso',
      hairColor: 'oro',
      outfit: 'gala_imperiale',
      lealta: 64,
      affetto: 54,
      timore: 12,
      ambizione: 58,
      traits: ['Regale', 'Sensibile', 'Orgogliosa'],
      likes: 'elegante',
      dislikes: 'umile',
      secret: 'Teme che la madre del sovrano voglia annullare il matrimonio.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Promessa sposa per sigillare l\'alleanza con Solaria.']
    },
    {
      id: 'cortigiana_selene',
      name: 'Selene di Thalassia',
      role: 'Cortigiana Favorita',
      group: 'harem',
      haremRank: 'Favorita',
      bondType: 'Passione',
      gender: 'F',
      age: 20,
      skin: 'olivastro',
      hair: 'lungo_mosso',
      hairColor: 'corvino',
      outfit: 'seta_scarlatta',
      lealta: 58,
      affetto: 72,
      timore: 18,
      ambizione: 64,
      traits: ['Seducente', 'Astuta'],
      likes: 'audace',
      dislikes: 'marziale',
      secret: 'Conserva lettere d\'amore di un generale caduto in disgrazia.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Entrata nell\'Harem per la sua bellezza leggendaria.']
    },
    {
      id: 'cortigiana_miranda',
      name: 'Miranda d\'Aurelia',
      role: 'Dama di Corte',
      group: 'harem',
      haremRank: 'Dama',
      bondType: 'Interesse Economico',
      gender: 'F',
      age: 22,
      skin: 'ambrato',
      hair: 'raccolto_regale',
      hairColor: 'castano',
      outfit: 'gala_seducente',
      lealta: 45,
      affetto: 40,
      timore: 22,
      ambizione: 78,
      traits: ['Vanitosa', 'Calcolatrice'],
      likes: 'elegante',
      dislikes: 'umile',
      secret: 'Accetta doni dai mercanti di Thalassia per influenzare i dazi.',
      secretKnown: false,
      corrupt: true,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Cerca prestigio e ricchezza a palazzo.']
    },
    {
      id: 'cameriera_clara',
      name: 'Clara',
      role: 'Cameriera di Palazzo',
      group: 'palazzo',
      gender: 'F',
      age: 19,
      skin: 'avorio',
      hair: 'caschetto_severo',
      hairColor: 'castano',
      outfit: 'veste_servitore',
      lealta: 70,
      affetto: 58,
      timore: 45,
      ambizione: 25,
      traits: ['Discreta', 'Osservatrice'],
      likes: 'elegante',
      dislikes: 'rigido',
      secret: 'Ha visto Lord Corvino incontrare un messaggero incappucciato.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Riassetta le stanze dell\'ala imperiale ogni alba.']
    },
    {
      id: 'guardia_marcus',
      name: 'Capitano Marcus',
      role: 'Ufficiale Fidato',
      group: 'palazzo',
      gender: 'M',
      age: 28,
      skin: 'ebano',
      hair: 'rasato_guerriero',
      hairColor: 'corvino',
      outfit: 'uniforme_elite',
      lealta: 86,
      affetto: 52,
      timore: 25,
      ambizione: 30,
      traits: ['Fedele', 'Incorruttibile'],
      likes: 'marziale',
      dislikes: 'audace',
      secret: 'Esegue ordini delicati senza fare domande.',
      secretKnown: true,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Giurò fedeltà personale al giovane sovrano.']
    },
    {
      id: 'cuoca_berta',
      name: 'Berta',
      role: 'Capo Cuoca',
      group: 'palazzo',
      gender: 'F',
      age: 49,
      skin: 'olivastro',
      hair: 'raccolto_regale',
      hairColor: 'argento',
      outfit: 'veste_servitore',
      lealta: 62,
      affetto: 50,
      timore: 30,
      ambizione: 20,
      traits: ['Pettegola', 'Pratica'],
      likes: 'umile',
      dislikes: 'rigido',
      secret: 'Sa quale dama ordina tisane abortive alle cucine notturne.',
      secretKnown: false,
      corrupt: false,
      warned: 0,
      pregnant: false,
      imprisoned: false,
      dead: false,
      memory: ['Conosce ogni segreto che passa dalle cucine.']
    }
  ],

  CANDIDATE_POOL: [
    { name: 'Lord Cassio', role: 'Candidato Tesoriere', gender: 'M', age: 39, skin: 'olivastro', hair: 'corto_regale', hairColor: 'castano', traits: ['Esperto', 'Avaro'], corrupt: true, secret: 'Falsifica i registri del sale.' },
    { name: 'Dama Ginevra', role: 'Candidata Cortigiana', gender: 'F', age: 21, skin: 'avorio', hair: 'lungo_mosso', hairColor: 'oro', traits: ['Affascinante', 'Ambiziosa'], corrupt: false, secret: 'Cerca di scalzare Selene.' },
    { name: 'Comandante Tito', role: 'Candidato Generale', gender: 'M', age: 34, skin: 'ambrato', hair: 'rasato_guerriero', hairColor: 'corvino', traits: ['Audace', 'Leale'], corrupt: false, secret: 'Sopravvissuto all\'assedio di Ferroscuro.' },
    { name: 'Serena di Bruma', role: 'Informatrice', gender: 'F', age: 26, skin: 'ebano', hair: 'caschetto_severo', hairColor: 'corvino', traits: ['Astuta', 'Silenziosa'], corrupt: false, secret: 'Ex spia della Lega di Bruma.' }
  ],

  REGENCY_EVENTS: [
    {
      age: 14,
      title: 'L\'OMBRA DELLA REGGENZA',
      narrative: 'Hai quattordici anni. Nella Sala del Consiglio, tua madre Livia e la tutrice Valeria discutono i dazi sul grano come se tu non fossi nella stanza. Tutti attendono di vedere che tipo di sovrano diventerai.',
      choices: [
        { label: 'Obbedire con deferenza', indole: 'Statista', stats: { consenso: 4, timore: -2, stabilita: 3 }, charMod: { madre_livia: { affetto: 8, lealta: 6 }, tutrice_valeria: { affetto: 8 } }, log: 'Hai accettato con rispetto le decisioni della Reggenza.' },
        { label: 'Sbattere il pugno sul tavolo e intimorirli', indole: 'Tiranno', stats: { consenso: -3, timore: 8, stabilita: -1 }, charMod: { madre_livia: { timore: 10, affetto: -6 }, tutrice_valeria: { timore: 8 } }, log: 'Hai ricordato al Consiglio chi porta la corona, seminando timore.' },
        { label: 'Sorridere e sedurre l\'uditorio con parole suadenti', indole: 'Seduttore', stats: { consenso: 3, timore: 0, stabilita: 1 }, charMod: { tutrice_valeria: { affetto: 10 }, imperatrice_elena: { affetto: 6 } }, log: 'Hai incantato la corte con grazia precoce.' },
        { label: 'Osservare in silenzio e far spiare i loro conti', indole: 'Manipolatore', stats: { tesoro: 25, timore: 3 }, charMod: { spia_vespa: { lealta: 10 } }, log: 'Hai scelto l\'ombra, stringendo un patto silenzioso con Maestro Vespa.' }
      ]
    },
    {
      age: 16,
      title: 'LA CONGIURA DEI SEDICI ANNI',
      narrative: 'Un\'ispezione nelle caserme rivela che alcuni ufficiali giurano fedeltà alla Reggente Livia anziché a te. Il Generale Draco ti osserva in silenzio.',
      choices: [
        { label: 'Indossare la spada e guidare un\'esercitazione personale', indole: 'Guerriero', stats: { esercito: 15, timore: 5, consenso: 2 }, charMod: { generale_draco: { lealta: 12, affetto: 8 } }, log: 'A sedici anni hai dimostrato coraggio marziale davanti alle legioni.' },
        { label: 'Ricattare in segreto i capitani infedeli', indole: 'Manipolatore', stats: { tesoro: 40, timore: 6, stabilita: 2 }, charMod: { madre_livia: { timore: 8 } }, log: 'Hai piegato i capitani nell\'ombra senza spargere sangue.' },
        { label: 'Concedere amnistia pubblica in cambio di giuramento', indole: 'Statista', stats: { consenso: 6, stabilita: 5 }, charMod: { madre_livia: { affetto: 5 } }, log: 'La tua clemenza ha rafforzato la stabilità del regno.' }
      ]
    },
    {
      age: 18,
      isCoronation: true,
      title: 'L\'INCORONAZIONE E LA RESA DEI CONTI',
      narrative: 'Compi diciotto anni. La corona d\'ossidiana e oro è finalmente tua! La Madre Imperatrice Livia e la Tutrice Valeria si inginocchiano davanti al trono. La corte trattiene il fiato: quale sarà il loro destino?',
      choices: [
        { label: 'Onorarle come Consigliere Emerite (Clemenza & Consenso)', stats: { consenso: 10, stabilita: 8, timore: -4 }, fate: 'onore', log: 'Incoronazione: hai onorato Madre e Tutrice, conquistando il cuore del popolo.' },
        { label: 'Esiliarle nelle tenute di confine (Controllo Netto)', stats: { consenso: -2, timore: 8, stabilita: 4, tesoro: 60 }, fate: 'esilio', log: 'Incoronazione: hai allontanato Livia e Valeria per regnare senza ombre.' },
        { label: 'Gettarle nelle Segrete per tradimento della Reggenza (Terrore)', stats: { consenso: -10, timore: 18, stabilita: -4 }, fate: 'carcere', log: 'Incoronazione di sangue: hai imprigionato le tue stesse reggenti.' }
      ]
    }
  ]
};
