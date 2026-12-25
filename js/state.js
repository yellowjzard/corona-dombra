window.CoronaOmbra = window.CoronaOmbra || {};

window.CoronaOmbra.State = {
  STORAGE_KEY: 'corona_dombra_save_v1',
  current: null,

  createInitialState() {
    const D = window.CoronaOmbra.DATA;
    return {
      version: 1,
      year: 1,
      seasonIdx: 0, // 0 Primavera .. 3 Inverno
      phase: 'REGGENZA', // 'REGGENZA' | 'REGNO' | 'SUCCESSIONE'
      sovereign: {
        name: 'Giuliano',
        title: 'Imperatore', // 'Imperatore' | 'Dittatore'
        age: 14,
        skin: 'olivastro',
        hair: 'corto_regale',
        hairColor: 'corvino',
        mark: 'nessuno',
        indole: 'Statista',
        outfit: 'regenza_giovanile'
      },
      stats: {
        tesoro: 450,
        consenso: 52,
        timore: 28,
        stabilita: 60,
        esercito: 120
      },
      taxEdict: 'equilibrate',
      capitalUpgrades: {
        caserme_cap: 1,
        esattorie: 1,
        ministeri: 1,
        padiglioni_harem: 1,
        accademia_guerra: 0,
        accademia_ombra: 0,
        monumento_trionfo: 0
      },
      researchedTechs: [],
      cooldowns: {
        spyInvestigation: 0,
        diplomacy: 0
      },
      kingdoms: JSON.parse(JSON.stringify(D.INITIAL_KINGDOMS)),
      haremRooms: JSON.parse(JSON.stringify(D.INITIAL_HAREM_ROOMS)),
      characters: JSON.parse(JSON.stringify(D.INITIAL_CHARACTERS)),
      candidates: [
        JSON.parse(JSON.stringify(D.CANDIDATE_POOL[0])),
        JSON.parse(JSON.stringify(D.CANDIDATE_POOL[1]))
      ],
      heirs: [],
      triggeredRegencyAges: [],
      pendingModalEvent: null,
      ui: {
        activeView: 'mappa',
        selectedKingdomId: 'valcorvo',
        selectedCharId: 'imperatrice_elena',
        povLocation: 'camera',
        lastDialogue: null,
        logFilter: 'all'
      },
      logs: [
        {
          id: 1,
          year: 1,
          season: 'Primavera',
          cat: 'politica',
          text: 'Anno I: Hai ereditato il trono a soli 14 anni. La Madre Imperatrice Livia e la Tutrice Valeria guidano la Reggenza.'
        }
      ]
    };
  },

  init() {
    const loaded = this.loadFromLocal();
    if (loaded) {
      this.current = loaded;
    } else {
      this.current = this.createInitialState();
      // Trigger initial age-14 regency event
      this.current.pendingModalEvent = window.CoronaOmbra.DATA.REGENCY_EVENTS[0];
      this.current.triggeredRegencyAges.push(14);
    }
    return this.current;
  },

  saveToLocal() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.current));
      return true;
    } catch (e) {
      console.error('Save failed:', e);
      return false;
    }
  },

  loadFromLocal() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.sovereign || !parsed.characters) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  },

  resetNewGame() {
    this.current = this.createInitialState();
    this.current.pendingModalEvent = window.CoronaOmbra.DATA.REGENCY_EVENTS[0];
    this.current.triggeredRegencyAges.push(14);
    this.saveToLocal();
    return this.current;
  },

  exportJSON() {
    return JSON.stringify(this.current, null, 2);
  },

  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !parsed.sovereign || !parsed.stats || !parsed.characters) {
      throw new Error('File JSON non valido per Corona d\'Ombra.');
    }
    this.current = parsed;
    this.saveToLocal();
    return this.current;
  },

  getChar(id) {
    return this.current.characters.find(c => c.id === id);
  },

  getKingdom(id) {
    return this.current.kingdoms.find(k => k.id === id);
  },

  getSovereignAsChar() {
    const s = this.current.sovereign;
    return {
      id: 'SOVEREIGN',
      name: `${s.title} ${s.name}`,
      role: s.title,
      gender: 'M',
      age: s.age,
      skin: s.skin,
      hair: s.hair,
      hairColor: s.hairColor,
      mark: s.mark,
      outfit: s.outfit,
      isSovereign: true,
      lealta: 100,
      affetto: 100,
      timore: this.current.stats.timore,
      ambizione: 100
    };
  }
};
