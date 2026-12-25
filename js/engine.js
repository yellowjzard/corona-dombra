window.CoronaOmbra = window.CoronaOmbra || {};

window.CoronaOmbra.Engine = {
  clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  },

  addLog(cat, text) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    st.logs.unshift({
      id: Date.now() + Math.random(),
      year: st.year,
      season: D.SEASONS[st.seasonIdx],
      cat,
      text
    });
    if (st.logs.length > 140) st.logs.pop();
  },

  applyStatDeltas(deltas) {
    const s = window.CoronaOmbra.State.current.stats;
    if (deltas.tesoro) s.tesoro = Math.max(0, Math.round(s.tesoro + deltas.tesoro));
    if (deltas.consenso) s.consenso = this.clamp(s.consenso + deltas.consenso, 0, 100);
    if (deltas.timore) s.timore = this.clamp(s.timore + deltas.timore, 0, 100);
    if (deltas.stabilita) s.stabilita = this.clamp(s.stabilita + deltas.stabilita, 0, 100);
    if (deltas.esercito) s.esercito = Math.max(0, Math.round(s.esercito + deltas.esercito));
  },

  modifyChar(charId, deltas, memoryNote) {
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c) return;
    if (deltas.lealta) c.lealta = this.clamp(c.lealta + deltas.lealta, 0, 100);
    if (deltas.affetto) c.affetto = this.clamp(c.affetto + deltas.affetto, 0, 100);
    if (deltas.timore) c.timore = this.clamp(c.timore + deltas.timore, 0, 100);
    if (deltas.ambizione) c.ambizione = this.clamp(c.ambizione + deltas.ambizione, 0, 100);
    if (memoryNote) {
      c.memory = c.memory || [];
      c.memory.unshift(memoryNote);
      if (c.memory.length > 12) c.memory.pop();
    }
  },

  // === ADVANCE SEASON ===
  advanceSeason() {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;

    st.seasonIdx += 1;
    let newYear = false;
    if (st.seasonIdx >= 4) {
      st.seasonIdx = 0;
      st.year += 1;
      st.sovereign.age += 1;
      newYear = true;
      st.characters.forEach(c => {
        if (!c.dead) {
          c.age += 1;
          if (c.age === 18 && c.haremRank === 'Imperatrice') {
            c.role = 'Imperatrice Consorte';
            c.memory = c.memory || [];
            c.memory.unshift('Ha raggiunto la piena maturità imperiale a 18 anni.');
          } else if (c.age === 35) {
            c.memory = c.memory || [];
            c.memory.unshift('Entrata nell\'età matura: il suo sguardo si è fatto più severo.');
          } else if (c.age === 50) {
            c.memory = c.memory || [];
            c.memory.unshift('I capelli iniziano a ingrigire sotto il peso degli anni a palazzo.');
          }
        }
      });
      st.heirs.forEach(h => h.age += 1);
    }

    // Cooldowns
    if (st.cooldowns.spyInvestigation > 0) st.cooldowns.spyInvestigation -= 1;
    if (st.cooldowns.diplomacy > 0) st.cooldowns.diplomacy -= 1;

    // Income & Economy
    const edict = D.TAX_EDICTS.find(e => e.id === st.taxEdict) || D.TAX_EDICTS[1];
    let baseIncome = 45 + (st.capitalUpgrades.esattorie * 18);
    if (st.researchedTechs.includes('catasto')) baseIncome *= 1.2;

    // Territory structures
    let territoryIncome = 0;
    let territoryArmy = 0;
    st.kingdoms.forEach(k => {
      if (k.status === 'conquistato' || k.status === 'alleato') {
        if (k.structures.includes('emporio')) territoryIncome += 22;
        if (k.structures.includes('caserma')) territoryArmy += 8;
      }
    });

    // Corruption check
    const corruptCouncil = st.characters.filter(c => c.group === 'consiglio' && !c.imprisoned && !c.dead && c.corrupt);
    const stolenGold = corruptCouncil.length * 16;

    const totalGold = Math.round((baseIncome * edict.taxMult) + territoryIncome - stolenGold);
    let consensoDelta = edict.consensoDelta;
    let stabilitaDelta = edict.stabilitaDelta + Math.floor(st.capitalUpgrades.ministeri * 0.8);
    let timoreDelta = 0;

    // Indole & Sovereign Outfit
    if (st.sovereign.indole === 'Statista') consensoDelta += 1;
    if (st.sovereign.indole === 'Tiranno') timoreDelta += 2;
    const sovOutfit = D.OUTFITS[st.sovereign.outfit];
    if (sovOutfit && sovOutfit.effects) {
      consensoDelta += (sovOutfit.effects.consenso || 0);
      timoreDelta += (sovOutfit.effects.timore || 0);
    }
    if (st.capitalUpgrades.monumento_trionfo > 0) {
      stabilitaDelta += 1;
    }

    this.applyStatDeltas({
      tesoro: totalGold,
      consenso: consensoDelta,
      stabilita: stabilitaDelta,
      timore: timoreDelta,
      esercito: territoryArmy
    });

    this.addLog('politica', `Bilancio stagionale: +${totalGold} Tesoro${stolenGold > 0 ? ' (si sospettano ammanchi nelle esattorie)' : ''}.`);

    // Pregnancies & Heirs
    st.characters.forEach(c => {
      if (c.pregnant && !c.dead && !c.imprisoned) {
        c.pregnantSeasons = (c.pregnantSeasons || 0) + 1;
        if (c.pregnantSeasons >= 2) {
          c.pregnant = false;
          c.pregnantSeasons = 0;
          const isSecret = !!c.secretPregnancy;
          const heirName = c.gender === 'F' ? this.randomHeirName() : 'Erede';
          const newHeir = {
            id: 'heir_' + Date.now() + Math.floor(Math.random() * 99),
            name: heirName,
            motherId: c.id,
            motherName: c.name,
            age: 0,
            legitimate: !isSecret,
            trait: ['Astuto', 'Forte', 'Carismatico', 'Ombra'][Math.floor(Math.random() * 4)]
          };
          st.heirs.push(newHeir);
          if (isSecret) {
            c.secretPregnancy = false;
            this.addLog('intrigo', `Parto segreto! ${c.name} ha dato alla luce ${heirName} nell'ombra. Le voci rischiano di trapelare.`);
            this.applyStatDeltas({ consenso: -3, stabilita: -2 });
          } else {
            this.addLog('harem', `Fiocco d'oro a palazzo: ${c.name} ha dato alla luce l'erede ${heirName}!`);
            this.applyStatDeltas({ consenso: 4, stabilita: 3 });
          }
        }
      }
    });

    // Enemy Counterattack risk
    const hostileNeighbors = st.kingdoms.filter(k => k.status === 'ostile' && k.relation < -30);
    if (hostileNeighbors.length > 0 && Math.random() < 0.25) {
      const attacker = hostileNeighbors[Math.floor(Math.random() * hostileNeighbors.length)];
      const defense = st.stats.esercito + (st.capitalUpgrades.caserme_cap * 10);
      if (defense < attacker.strength * 1.15) {
        // Check if we have a conquered territory bordering them to lose
        const conqueredBorder = st.kingdoms.find(k => k.status === 'conquistato' && attacker.neighbors.includes(k.id));
        if (conqueredBorder && !conqueredBorder.structures.includes('caserma')) {
          conqueredBorder.status = 'ostile';
          conqueredBorder.relation = -20;
          this.applyStatDeltas({ stabilita: -6, esercito: -15 });
          this.addLog('guerra', `CONTRATTACCO! ${attacker.name} ha sostenuto una rivolta e ti ha strappato ${conqueredBorder.name}!`);
        } else {
          this.applyStatDeltas({ tesoro: -35, esercito: -12, stabilita: -3 });
          this.addLog('guerra', `Incursione di ${attacker.name} ai confini! Perdite nelle legioni (-12) e razzie (-35 Oro).`);
        }
      } else {
        this.addLog('guerra', `Tentativo di incursione da ${attacker.name} respinto dalle tue guarnigioni.`);
      }
    }

    // Refresh candidate pool occasionally
    if (st.candidates.length < 2 && Math.random() < 0.6) {
      const pool = D.CANDIDATE_POOL.filter(p => !st.characters.some(c => c.name === p.name) && !st.candidates.some(x => x.name === p.name));
      if (pool.length > 0) {
        st.candidates.push(JSON.parse(JSON.stringify(pool[0])));
      }
    }

    // Regency & Coronation events
    if (newYear) {
      const regEv = D.REGENCY_EVENTS.find(e => e.age === st.sovereign.age && !st.triggeredRegencyAges.includes(e.age));
      if (regEv) {
        st.triggeredRegencyAges.push(regEv.age);
        st.pendingModalEvent = regEv;
      }
      if (st.sovereign.age >= 65 && Math.random() < 0.35 && !st.pendingModalEvent) {
        st.phase = 'SUCCESSIONE';
        this.addLog('politica', `Il peso degli anni grava sul sovrano (${st.sovereign.age} anni). È tempo di designare il successore!`);
      }
    }

    window.CoronaOmbra.State.saveToLocal();
  },

  randomHeirName() {
    const names = ['Valerio', 'Aurelio', 'Cassio', 'Livia', 'Ottavia', 'Druso', 'Settimio', 'Flavia'];
    return names[Math.floor(Math.random() * names.length)];
  },

  // === RESOLVE REGENCY / CORONATION CHOICE ===
  resolveRegencyChoice(eventObj, choiceIdx) {
    const st = window.CoronaOmbra.State.current;
    const choice = eventObj.choices[choiceIdx];
    if (!choice) return;

    if (choice.indole) {
      st.sovereign.indole = choice.indole;
    }
    if (choice.stats) this.applyStatDeltas(choice.stats);
    if (choice.charMod) {
      Object.keys(choice.charMod).forEach(cid => {
        this.modifyChar(cid, choice.charMod[cid], choice.log);
      });
    }

    if (eventObj.isCoronation) {
      st.phase = 'REGNO';
      if (st.sovereign.outfit === 'regenza_giovanile') {
        st.sovereign.outfit = 'gala_corte';
      }
      if (choice.fate === 'onore') {
        this.modifyChar('madre_livia', { lealta: 18, affetto: 15 }, 'Onorata all\'Incoronazione.');
        this.modifyChar('tutrice_valeria', { lealta: 18, affetto: 15 }, 'Onorata all\'Incoronazione.');
      } else if (choice.fate === 'esilio') {
        const m = window.CoronaOmbra.State.getChar('madre_livia');
        const t = window.CoronaOmbra.State.getChar('tutrice_valeria');
        if (m) { m.group = 'esilio'; m.role = 'Esiliata'; }
        if (t) { t.group = 'esilio'; t.role = 'Esiliata'; }
      } else if (choice.fate === 'carcere') {
        const m = window.CoronaOmbra.State.getChar('madre_livia');
        const t = window.CoronaOmbra.State.getChar('tutrice_valeria');
        if (m) { m.imprisoned = true; m.outfit = 'penitente_catene'; m.lealta = 5; m.timore = 85; }
        if (t) { t.imprisoned = true; t.outfit = 'penitente_catene'; t.lealta = 10; t.timore = 80; }
      }
    }

    this.addLog('politica', choice.log);
    st.pendingModalEvent = null;
    window.CoronaOmbra.State.saveToLocal();
  },

  // === ASSIGN OUTFIT (POWER, SEDUCTION, DISCOMFORT) ===
  assignOutfit(charId, outfitId, locationId) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const c = window.CoronaOmbra.State.getChar(charId);
    const outfit = D.OUTFITS[outfitId];
    if (!c || !outfit) return { msg: 'Personaggio o abito non valido.' };

    c.outfit = outfitId;
    const eff = outfit.effects || {};
    let affDelta = eff.affetto || 0;
    let leaDelta = eff.lealta || 0;
    let timDelta = eff.timore || 0;

    // Gusti / Avversioni
    let tasteNote = '';
    if (c.likes && outfit.styleTag === c.likes) {
      affDelta += 6;
      leaDelta += 3;
      tasteNote = ` Apprezza molto lo stile (${c.likes}).`;
    } else if (c.dislikes && outfit.styleTag === c.dislikes) {
      affDelta -= 7;
      leaDelta -= 4;
      tasteNote = ` Detesta profondamente questo stile (${c.dislikes})!`;
    }

    // Disagio extra per nobili / imperatrici
    if (outfit.category === 'disagio' && (c.haremRank === 'Imperatrice' || c.group === 'consiglio' || c.group === 'famiglia')) {
      affDelta -= 6;
      timDelta += 5;
      tasteNote += ' L\'umiliazione brucia il suo orgoglio.';
    }

    this.modifyChar(charId, { affetto: affDelta, lealta: leaDelta, timore: timDelta }, `Costretta/o a indossare: ${outfit.name}.`);

    // Scandal & Jealousy check
    const loc = D.LOCATIONS.find(l => l.id === locationId);
    const isPublic = loc ? loc.public : false;
    let scandalTriggered = false;
    let risk = eff.scandaloRisk || 0;
    if (isPublic && outfit.category === 'seduzione') risk += 35;

    if (risk > 0 && Math.random() * 100 < risk) {
      scandalTriggered = true;
      const consensoLoss = st.researchedTechs.includes('burocrazia_ferrea') ? -2 : -5;
      this.applyStatDeltas({ consenso: consensoLoss, stabilita: -2 });
      this.addLog('intrigo', `SCANDALO a palazzo! ${c.name} in "${outfit.name}" ha suscitato mormorii e sdegno (${consensoLoss} Consenso).`);
    } else {
      this.addLog('harem', `Guardaroba: ${c.name} indossa ora "${outfit.name}".${tasteNote}`);
    }

    // Jealousy among rivals in Harem
    if (c.group === 'harem' && (outfit.category === 'potere' || outfit.category === 'seduzione')) {
      st.characters.filter(x => x.group === 'harem' && x.id !== c.id && !x.dead).forEach(rival => {
        if (rival.ambizione >= 60) {
          this.modifyChar(rival.id, { affetto: -3 }, `Invidiosa dell'abito donato a ${c.name}.`);
        }
      });
    }

    // Update immediate POV reaction when assigning outfit
    if (outfit.category === 'disagio') {
      st.ui.lastDialogue = {
        caption: `${c.name} abbassa le spalle e distoglie lo sguardo sotto la luce fredda, costretta in "${outfit.name}".`,
        speech: `"Volete umiliarmi davanti a tutta la corte, Altezza? Non dimenticherò questo affronto."`,
        moodNote: 'Postura dimessa • Disagio / Subordinazione',
        speaker: c.name,
        locationId: locationId || st.ui.povLocation
      };
    } else if (outfit.category === 'seduzione') {
      st.ui.lastDialogue = {
        caption: `La luce calda delle candele accarezza le sete di "${outfit.name}" mentre ${c.name} inclina il capo verso di te.`,
        speech: `"Vi piace vedermi così, mio signore? Ogni sguardo nella stanza è già acceso."`,
        moodNote: 'Luce calda • Seduzione / Fascino',
        speaker: c.name,
        locationId: locationId || st.ui.povLocation
      };
    } else {
      st.ui.lastDialogue = {
        caption: `${c.name} raddrizza le spalle con solennità regale indossando "${outfit.name}".`,
        speech: `"Un abito degno della vostra gloria, Sire. Sono pronta a servire la Corona."`,
        moodNote: 'Portamento fiero • Potere / Solennità',
        speaker: c.name,
        locationId: locationId || st.ui.povLocation
      };
    }

    window.CoronaOmbra.State.saveToLocal();
    return {
      msg: `${c.name} ora indossa "${outfit.name}".${tasteNote}${scandalTriggered ? ' ⚠️ È scoppiato uno scandalo!' : ''}`,
      scandalTriggered
    };
  },

  // === TRUTH / LIE LOGIC ===
  evaluateTruthOrLie(char, actionType) {
    const st = window.CoronaOmbra.State.current;
    const outfit = window.CoronaOmbra.DATA.OUTFITS[char.outfit];
    const isDisagio = outfit && outfit.category === 'disagio';

    let truthScore = (char.lealta * 0.55) + (char.affetto * 0.3) + (char.timore * 0.35) - (char.ambizione * 0.45);
    if (st.sovereign.indole === 'Manipolatore') truthScore += 18;
    if (st.sovereign.outfit === 'mantello_ombra') truthScore += 15;
    if (st.capitalUpgrades.accademia_ombra > 0) truthScore += 12;
    if (isDisagio && char.affetto < 45) truthScore -= 18; // resentment can push them to lie or frame!
    if (actionType === 'pressione') truthScore += 12;

    const roll = Math.random() * 100;
    if (roll < truthScore) return 'verita';
    if (roll < truthScore + 25) return 'omissione';
    return 'falsa_accusa';
  },

  // === POV DIALOGUE & ACTIONS ===
  performDialogue(charId, topic, locationId) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c) return null;

    const outfit = D.OUTFITS[c.outfit];
    const isDisagio = outfit && outfit.category === 'disagio';
    const isSeductive = outfit && outfit.category === 'seduzione';
    const sovBonus = (D.OUTFITS[st.sovereign.outfit]?.effects?.affettoBonus || 0) + (st.sovereign.indole === 'Seduttore' ? 4 : 0);

    let caption = '';
    let speech = '';
    let moodNote = isDisagio ? ' (A disagio per l\'abito imposto)' : (isSeductive ? ' (Sguardo seducente)' : '');

    if (topic === 'amore') {
      const delta = 5 + Math.floor(sovBonus / 2) - (isDisagio ? 4 : 0);
      this.modifyChar(c.id, { affetto: delta }, 'Incontro intimo e parole dolci.');
      if (isDisagio) {
        caption = `${c.name} abbassa lo sguardo, stringendo i lembi del suo abito umiliante.`;
        speech = `"Le vostre parole sono dolci, Altezza... ma è difficile sentirsi amati vestiti così."`;
      } else if (c.affetto >= 60 || isSeductive) {
        caption = `${c.name} si avvicina con un sorriso complice nell'ombra della stanza.`;
        speech = `"Ogni mio respiro appartiene alla vostra corona, mio signore. Ditemi cosa desiderate."`;
      } else {
        caption = `${c.name} mantiene una compostezza formale, studiando le tue intenzioni.`;
        speech = `"Apprezzo la vostra attenzione, Sire. Il tempo dirà se è sincera."`;
      }
    } else if (topic === 'politica') {
      const verdict = this.evaluateTruthOrLie(c, 'consiglio');
      if (verdict === 'verita') {
        caption = `${c.name} si china leggermente e ti confida un'analisi lucida della corte.`;
        speech = c.group === 'consiglio'
          ? `"Sire, le casse soffrono se non controllate i registri. Diffidate di chi ostenta troppa ricchezza."`
          : `"I nobili mormorano sui dazi attuali. Una vittoria militare o un editto clemente li placherebbe."`;
        this.applyStatDeltas({ stabilita: 1 });
      } else {
        caption = `${c.name} sorride in modo ambiguo, celando i propri veri interessi.`;
        speech = `"Tutto procede splendidamente, Altezza. Non avete motivo di temere alcuno nel Consiglio."`;
      }
    } else if (topic === 'voci') {
      const verdict = this.evaluateTruthOrLie(c, 'voci');
      const target = st.characters.find(x => x.id !== c.id && !x.dead && x.secret && !x.secretKnown);
      if (verdict === 'verita' && target) {
        target.secretKnown = true;
        caption = `${c.name} si guarda attorno prima di sussurrare un segreto bruciante.`;
        speech = `"Giurate che non direte chi ve l'ha riferito: su ${target.name} si dice che... ${target.secret}"`;
        this.addLog('intrigo', `Voce raccolta da ${c.name}: scoperto segreto su ${target.name}!`);
      } else if (verdict === 'falsa_accusa') {
        const innocent = st.characters.find(x => x.id !== c.id && !x.dead && !x.corrupt);
        caption = `${c.name} lascia cadere un'insinuazione velenosa con troppa disinvoltura.`;
        speech = `"Ho visto ${innocent ? innocent.name : 'qualcuno del Consiglio'} nascondere oro nelle proprie stanze... forse dovreste arrestarli."`;
        this.addLog('intrigo', `${c.name} ha lanciato un'accusa sospetta (possibile menzogna!).`);
      } else {
        caption = `${c.name} scuote il capo con cautela.`;
        speech = `"I muri hanno orecchie, mio signore. Non ho prove certe questa stagione."`;
      }
    } else if (topic === 'pressione') {
      this.modifyChar(c.id, { timore: 8, affetto: -5 }, 'Sottoposto/a a interrogatorio diretto.');
      const verdict = this.evaluateTruthOrLie(c, 'pressione');
      if (verdict === 'verita') {
        c.secretKnown = true;
        caption = `Sotto il tuo sguardo inflessibile, ${c.name} cede alla paura.`;
        speech = `"Basta! Vi dirò tutto! Il mio segreto è questo: ${c.secret || 'Non ho nulla da nascondere, giuro!'}"`;
        this.addLog('intrigo', `Interrogatorio riuscito su ${c.name}: segreto svelato.`);
      } else {
        caption = `${c.name} serra la mascella, resistendo alla tua pressione.`;
        speech = `"Potete minacciarmi quanto volete, Sire, ma non otterrete menzogne da me!"`;
      }
    } else if (topic === 'erede') {
      if (c.gender !== 'F') {
        return { caption: 'Azione non applicabile.', speech: '"Sire, credo abbiate sbagliato interlocutore."', moodNote: '' };
      }
      if (c.pregnant) {
        caption = `${c.name} porta una mano al ventre con apprensione.`;
        speech = `"Porto già in grembo il vostro sangue, Altezza. Dobbiamo attendere la prossima stagione."`;
      } else {
        const room = st.haremRooms.find(r => r.occupantId === c.id);
        const proxBonus = room ? (room.prox === 1 ? 18 : room.prox === 2 ? 10 : 4) : 5;
        const chance = 30 + proxBonus + (st.capitalUpgrades.padiglioni_harem * 3) + (c.affetto * 0.25);
        this.modifyChar(c.id, { affetto: 4 }, 'Notte trascorsa insieme per cercare un erede.');
        if (Math.random() * 100 < chance) {
          c.pregnant = true;
          c.pregnantSeasons = 0;
          c.secretPregnancy = c.group !== 'harem';
          caption = `Le candele si spengono nell'alcova. Un nuovo destino dinastico ha inizio.`;
          speech = c.secretPregnancy
            ? `"Siete stato audace, mio signore... se resterò incinta, dovremo nasconderlo alla corte."`
            : `"Che gli dèi benedicano questa notte, mio Imperatore."`;
          this.addLog(c.secretPregnancy ? 'intrigo' : 'harem', `${c.name} potrebbe essere in attesa di un erede${c.secretPregnancy ? ' (IN SEGRETO!)' : ''}.`);
        } else {
          caption = `La notte trascorre tra sete e sospiri, ma nessun segno ancora si manifesta.`;
          speech = `"Restate con me anche alla prossima luna, Altezza."`;
        }
      }
    } else if (topic === 'forza') {
      // Imporsi con la forza: alto impatto se molto amata o di alto rango
      const highRank = c.haremRank === 'Imperatrice' || c.group === 'famiglia' || c.affetto >= 70;
      const consensoLoss = highRank ? -8 : -3;
      this.modifyChar(c.id, { affetto: -18, lealta: -12, timore: 20 }, 'Ti sei imposto con la forza.');
      this.applyStatDeltas({ consenso: consensoLoss, timore: 6 });
      caption = `Imponi la tua volontà senza ammettere repliche. Il silenzio cala gelido nella stanza.`;
      speech = `"Avete ottenuto ciò che volevate con la forza, Sire... ma non avrete mai il mio cuore."`;
      this.addLog('intrigo', `Ti sei imposto con la forza su ${c.name} (${consensoLoss} Consenso, +Timore).`);
    } else if (topic === 'camera_segreto') {
      // Per cameriere/personale: rischio testimoni
      const bribeCost = st.researchedTechs.includes('rete_informatori') ? 20 : 40;
      const witnessCaught = Math.random() < 0.45;
      this.modifyChar(c.id, { affetto: 5, timore: 4 }, 'Portata in camera in segreto.');
      if (witnessCaught) {
        if (st.stats.tesoro >= bribeCost) {
          this.applyStatDeltas({ tesoro: -bribeCost });
          caption = `Una guardia ha intravisto ${c.name} sgattaiolare nella tua camera! Paghi ${bribeCost} Oro per comprarne il silenzio.`;
          speech = `"Per fortuna avete zittito quella guardia in tempo, Altezza..."`;
          this.addLog('intrigo', `Incontro segreto con ${c.name}: testimone pagato (-${bribeCost} Oro).`);
        } else {
          this.applyStatDeltas({ consenso: -6, timore: 4 });
          caption = `Un testimone ha visto tutto e non hai oro per zittirlo! La voce corre a palazzo.`;
          speech = `"Domattina tutte le cucine parleranno di noi, mio signore!"`;
          this.addLog('intrigo', `Scandalo! Incontro segreto con ${c.name} scoperto da testimoni.`);
        }
      } else {
        caption = `Nessuno vi ha visto varcare la soglia. L'ombra protegge il vostro segreto.`;
        speech = `"Nessuno sospetta nulla, Altezza. Sono vostra nell'ombra."`;
      }
    } else if (topic === 'camera_pubblico') {
      this.modifyChar(c.id, { affetto: -4, timore: 12 }, 'Chiamata in camera alla luce del sole.');
      this.applyStatDeltas({ consenso: -5, timore: 5 });
      caption = `Ordini pubblicamente che ${c.name} venga condotta nelle tue stanze, sfidando gli sguardi della corte.`;
      speech = `"Tutti ci stanno guardando, Sire... nessuno osa più contraddirvi."`;
      this.addLog('harem', `Hai condotto ${c.name} in camera alla luce del sole (-5 Consenso, +5 Timore).`);
    } else if (topic === 'ammetti_harem') {
      c.group = 'harem';
      c.haremRank = 'Cortigiana';
      c.bondType = 'Passione';
      c.role = 'Cortigiana';
      this.modifyChar(c.id, { affetto: 12, lealta: 8 }, 'Ammessa ufficialmente nell\'Harem Imperiale.');
      caption = `Dichiari ufficialmente l'ingresso di ${c.name} nell'Harem Imperiale.`;
      speech = `"Da serva a dama dell'Imperatore... non dimenticherò mai questo onore!"`;
      this.addLog('harem', `${c.name} è stata ammessa ufficialmente nell'Harem.`);
    }

    const result = { caption, speech, moodNote, speaker: c.name, locationId };
    st.ui.lastDialogue = result;
    window.CoronaOmbra.State.saveToLocal();
    return result;
  },

  // === HAREM FLOORPLAN & ACTIONS ===
  assignHaremRoom(charId, roomId) {
    const st = window.CoronaOmbra.State.current;
    const room = st.haremRooms.find(r => r.id === roomId);
    const char = window.CoronaOmbra.State.getChar(charId);
    if (!room || !char || room.isSovereign) return;

    // Free old room
    st.haremRooms.forEach(r => {
      if (r.occupantId === charId) r.occupantId = null;
    });
    room.occupantId = charId;

    const proxMsg = room.prox === 1 ? 'vicinissima alla tua Camera (+Affetto)' : room.prox === 3 ? 'isolata e fredda (-Affetto, +Timore)' : 'confortevole';
    if (room.prox === 1) this.modifyChar(charId, { affetto: 6, lealta: 4 }, `Assegnata a ${room.name}.`);
    if (room.prox === 3) this.modifyChar(charId, { affetto: -8, timore: 6 }, `Relegata in ${room.name}.`);
    this.addLog('harem', `${char.name} è stata trasferita in "${room.name}" (${proxMsg}).`);
    window.CoronaOmbra.State.saveToLocal();
  },

  upgradeHaremRoom(roomId) {
    const st = window.CoronaOmbra.State.current;
    const room = st.haremRooms.find(r => r.id === roomId);
    if (!room || room.level >= room.maxLevel) return { ok: false, msg: 'Stanza già al massimo livello.' };
    const cost = 75 * room.level;
    if (st.stats.tesoro < cost) return { ok: false, msg: `Servono ${cost} Oro.` };
    st.stats.tesoro -= cost;
    room.level += 1;
    if (room.occupantId && room.occupantId !== 'SOVEREIGN') {
      this.modifyChar(room.occupantId, { affetto: 8 }, `Arredi potenziati in ${room.name}.`);
    }
    this.addLog('harem', `Potenziata la stanza "${room.name}" al Livello ${room.level}.`);
    window.CoronaOmbra.State.saveToLocal();
    return { ok: true, msg: `${room.name} potenziata al Livello ${room.level}!` };
  },

  testHaremLoyalty(charId) {
    const st = window.CoronaOmbra.State.current;
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c) return null;
    const resistScore = c.lealta * 0.6 + c.affetto * 0.4 - c.ambizione * 0.35;
    const resisted = Math.random() * 100 < resistScore;
    if (resisted) {
      this.modifyChar(c.id, { lealta: 6 }, 'Ha superato il test segreto di fedeltà.');
      this.addLog('intrigo', `Test di Fedeltà: ${c.name} ha respinto con sdegno le lusinghe di Capitano Marcus.`);
      window.CoronaOmbra.State.saveToLocal();
      return { resisted: true, msg: `${c.name} ha RESPITO l'ufficiale fidato ed è rimasta fedele!` };
    } else {
      c.secretKnown = true;
      c.secret = 'Ha ceduto alle lusinghe di un ufficiale durante un test segreto.';
      this.modifyChar(c.id, { lealta: -15 }, 'Ha ceduto al test segreto di fedeltà!');
      this.addLog('intrigo', `TRADIMENTO! ${c.name} ha ceduto al Test di Fedeltà condotto da Marcus.`);
      window.CoronaOmbra.State.saveToLocal();
      return { resisted: false, msg: `⚠️ ${c.name} HA CEDUTO al test di fedeltà! Puoi arrestarla o umiliarla.` };
    }
  },

  grantCourtesanToOfficer(charId) {
    const st = window.CoronaOmbra.State.current;
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c || c.haremRank === 'Imperatrice') return { ok: false, msg: 'Non puoi concedere un\'Imperatrice!' };
    c.group = 'concessa';
    c.role = 'Moglie di Ufficiale';
    st.haremRooms.forEach(r => { if (r.occupantId === charId) r.occupantId = null; });
    this.modifyChar('generale_draco', { lealta: 12, affetto: 10 }, `Ha ricevuto ${c.name} in dono.`);
    this.applyStatDeltas({ esercito: 10, consenso: 2 });
    this.addLog('harem', `Hai concesso ${c.name} in sposa a un ufficiale fedele (+10 Esercito, +Lealtà).`);
    window.CoronaOmbra.State.saveToLocal();
    return { ok: true, msg: `${c.name} è stata concessa a un ufficiale (+10 Esercito).` };
  },

  // === COUNCIL, SPYING & TRIBUNAL ===
  acceptCandidate(idx, accept) {
    const st = window.CoronaOmbra.State.current;
    const cand = st.candidates[idx];
    if (!cand) return;
    st.candidates.splice(idx, 1);
    if (accept) {
      const isFemale = cand.gender === 'F';
      const newChar = {
        id: 'cand_' + Date.now(),
        name: cand.name,
        role: cand.role.replace('Candidato ', '').replace('Candidata ', ''),
        group: isFemale && cand.role.includes('Cortigiana') ? 'harem' : 'consiglio',
        haremRank: isFemale && cand.role.includes('Cortigiana') ? 'Dama' : undefined,
        bondType: isFemale && cand.role.includes('Cortigiana') ? 'Ambizione' : undefined,
        gender: cand.gender,
        age: cand.age,
        skin: cand.skin,
        hair: cand.hair,
        hairColor: cand.hairColor,
        outfit: isFemale ? 'gala_seducente' : 'veste_consiglio',
        lealta: 55,
        affetto: 45,
        timore: 20,
        ambizione: 65,
        traits: cand.traits,
        likes: 'elegante',
        dislikes: 'umile',
        secret: cand.secret,
        secretKnown: false,
        corrupt: cand.corrupt,
        warned: 0,
        pregnant: false,
        imprisoned: false,
        dead: false,
        memory: ['Ammesso/a a corte per tua decisione.']
      };
      st.characters.push(newChar);
      this.addLog('politica', `Accettato/a a corte: ${newChar.name} (${newChar.role}).`);
    } else {
      this.addLog('politica', `Respinta la candidatura di ${cand.name}.`);
    }
    window.CoronaOmbra.State.saveToLocal();
  },

  spyAction(charId, action) {
    const st = window.CoronaOmbra.State.current;
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c) return { ok: false, msg: 'Personaggio non trovato.' };

    if (action === 'interroga') {
      if (st.cooldowns.spyInvestigation > 0) {
        return { ok: false, msg: `Indagini in ricarica: attendi ${st.cooldowns.spyInvestigation} stagioni.` };
      }
      st.cooldowns.spyInvestigation = st.capitalUpgrades.accademia_ombra > 0 ? 1 : 2;
      c.secretKnown = true;
      this.modifyChar(c.id, { timore: 8, affetto: -4 }, 'Indagato dalle spie imperiali.');
      const corruptText = c.corrupt ? 'CONFERMATO: Sottrae fondi imperiali!' : 'Nessuna prova di furto, ma il suo segreto è emerso.';
      this.addLog('intrigo', `Indagine su ${c.name}: ${corruptText} (${c.secret})`);
      window.CoronaOmbra.State.saveToLocal();
      return { ok: true, msg: `Indagine completata su ${c.name}: ${corruptText}` };
    }

    if (action === 'ammonisci') {
      c.warned = (c.warned || 0) + 1;
      this.modifyChar(c.id, { timore: 12, lealta: 4, affetto: -6 }, 'Ammonito/a ufficialmente dal Sovrano.');
      if (c.corrupt && Math.random() < 0.5) {
        c.corrupt = false;
        this.addLog('politica', `${c.name} ha tremato al tuo ammonimento e ha cessato di rubare!`);
        window.CoronaOmbra.State.saveToLocal();
        return { ok: true, msg: `${c.name} è stato ammonito e sembra essersi redento.` };
      } else {
        this.addLog('intrigo', `${c.name} è stato ammonito (${c.warned}x), ma resta sotto stretta osservazione.`);
        window.CoronaOmbra.State.saveToLocal();
        return { ok: true, msg: `${c.name} è stato ammonito. Se recidivo, potrai arrestarlo.` };
      }
    }

    if (action === 'arresta') {
      c.imprisoned = true;
      c.outfit = 'penitente_catene';
      st.haremRooms.forEach(r => { if (r.occupantId === c.id) r.occupantId = null; });
      this.modifyChar(c.id, { lealta: -30, affetto: -30, timore: 30 }, 'Arrestato/a e gettato/a nelle Segrete.');
      if (!c.corrupt && c.lealta > 60) {
        // False arrest penalty!
        this.applyStatDeltas({ consenso: -7, stabilita: -5, timore: 6 });
        this.addLog('intrigo', `ARRESTO INGIUSTO! ${c.name} era fedele: la corte mormora (-7 Consenso, -5 Stabilità).`);
      } else {
        this.applyStatDeltas({ timore: 5, stabilita: 2 });
        this.addLog('intrigo', `${c.name} è stato arrestato e rinchiuso nelle Segrete.`);
      }
      window.CoronaOmbra.State.saveToLocal();
      return { ok: true, msg: `${c.name} è stato rinchiuso nelle Segrete.` };
    }
  },

  tribunalVerdict(charId, verdict) {
    const st = window.CoronaOmbra.State.current;
    const c = window.CoronaOmbra.State.getChar(charId);
    if (!c || !c.imprisoned) return;

    if (verdict === 'morte') {
      c.dead = true;
      c.imprisoned = false;
      const innocentPenalty = !c.corrupt ? -8 : 2;
      this.applyStatDeltas({ timore: 12, consenso: innocentPenalty, stabilita: c.corrupt ? 3 : -5 });
      this.addLog('intrigo', `SENTENZA CAPITALE: ${c.name} è stato giustiziato nella Piazza Nera (+12 Timore).`);
    } else if (verdict === 'grazia') {
      c.imprisoned = false;
      c.outfit = c.gender === 'F' ? 'gala_imperiale' : 'veste_consiglio';
      this.modifyChar(c.id, { lealta: 18, affetto: 15, timore: -10 }, 'Graziato/a dal Sovrano.');
      this.applyStatDeltas({ consenso: 5 });
      this.addLog('politica', `GRAZIA IMPERIALE: ${c.name} è stato liberato (+5 Consenso).`);
    } else if (verdict === 'riscatto') {
      c.imprisoned = false;
      c.group = 'esilio';
      this.applyStatDeltas({ tesoro: 120, timore: 2 });
      this.addLog('politica', `RISCATTO: La famiglia di ${c.name} ha pagato 120 Oro per la sua liberazione in esilio.`);
    }
    window.CoronaOmbra.State.saveToLocal();
  },

  // === WORLD MAP & EXPANSION ===
  kingdomAction(kingdomId, action) {
    const st = window.CoronaOmbra.State.current;
    const k = window.CoronaOmbra.State.getKingdom(kingdomId);
    if (!k) return { ok: false, msg: 'Regno non trovato.' };

    if (action === 'delegazione') {
      if (st.stats.tesoro < 60) return { ok: false, msg: 'Servono 60 Oro per inviare una delegazione.' };
      st.stats.tesoro -= 60;
      k.relation = this.clamp(k.relation + 22, -100, 100);
      if (k.relation >= 45 && k.status !== 'conquistato') k.status = 'alleato';
      else if (k.relation >= -5 && k.status === 'ostile') k.status = 'neutrale';
      this.addLog('politica', `Delegazione inviata a ${k.name}: relazioni migliorate (${k.relation}).`);
      window.CoronaOmbra.State.saveToLocal();
      return { ok: true, msg: `Relazioni con ${k.name} salite a ${k.relation}.` };
    }

    if (action === 'matrimonio') {
      if (k.status === 'conquistato') return { ok: false, msg: 'Regno già conquistato.' };
      if (k.relation < 15) return { ok: false, msg: 'Relazione troppo bassa (serve almeno +15) per un matrimonio politico.' };
      if (st.stats.tesoro < 120) return { ok: false, msg: 'Servono 120 Oro per la dote imperiale.' };
      st.stats.tesoro -= 120;
      k.status = 'alleato';
      k.relation = Math.max(k.relation, 75);
      // Add princess to Harem!
      const brideId = 'bride_' + k.id;
      if (!window.CoronaOmbra.State.getChar(brideId)) {
        st.characters.push({
          id: brideId,
          name: k.princess,
          role: `Imperatrice (${k.name})`,
          group: 'harem',
          haremRank: 'Imperatrice',
          bondType: 'Alleanza',
          kingdomId: k.id,
          gender: 'F',
          age: 19,
          skin: 'avorio',
          hair: 'lungo_mosso',
          hairColor: 'oro',
          outfit: 'gala_imperiale',
          lealta: 65,
          affetto: 50,
          timore: 15,
          ambizione: 55,
          traits: ['Regale', 'Diplomatica'],
          likes: 'elegante',
          dislikes: 'umile',
          secret: `Riferisce in segreto gli umori della corte al padre in ${k.name}.`,
          secretKnown: false,
          corrupt: false,
          warned: 0,
          pregnant: false,
          imprisoned: false,
          dead: false,
          memory: [`Sposata per sigillare l'alleanza con ${k.name}.`]
        });
      }
      this.applyStatDeltas({ consenso: 6, stabilita: 5, esercito: 15 });
      this.addLog('harem', `MATRIMONIO POLITICO: ${k.princess} entra nell'Harem! ${k.name} è ora tuo Alleato (+15 Esercito).`);
      window.CoronaOmbra.State.saveToLocal();
      return { ok: true, msg: `Alleanza sigillata con ${k.name}! ${k.princess} è nell'Harem.` };
    }

    if (action === 'attacca') {
      if (k.status === 'conquistato') return { ok: false, msg: 'Già conquistato.' };
      if (st.stats.esercito < 30) return { ok: false, msg: 'Esercito troppo debole (minimo 30 Legioni).' };
      let power = st.stats.esercito;
      if (st.sovereign.indole === 'Guerriero') power *= 1.15;
      if (st.capitalUpgrades.accademia_guerra > 0) power *= 1.25;
      if (st.researchedTechs.includes('macchine_assedio')) power *= 1.3;
      const alliesBonus = st.kingdoms.filter(x => x.status === 'alleato').length * 12;
      power += alliesBonus;

      const enemyPower = k.strength * (0.85 + Math.random() * 0.3);
      if (power >= enemyPower) {
        const losses = st.researchedTechs.includes('falange_nera') ? 14 : 22;
        k.status = 'conquistato';
        k.relation = -40;
        this.applyStatDeltas({ esercito: -losses, tesoro: k.wealth, timore: 8, consenso: 3 });
        this.addLog('guerra', `VITTORIA! Hai conquistato ${k.name} (+${k.wealth} Oro, -${losses} Legioni).`);
        window.CoronaOmbra.State.saveToLocal();
        return { ok: true, msg: `Vittoria! ${k.name} è ora sotto la Corona d'Ombra.` };
      } else {
        k.status = 'ostile';
        k.relation = -65;
        this.applyStatDeltas({ esercito: -30, stabilita: -6, consenso: -5 });
        this.addLog('guerra', `SCONFITTA a ${k.name}! Le nostre legioni ripiegano (-30 Esercito, -6 Stabilità).`);
        window.CoronaOmbra.State.saveToLocal();
        return { ok: false, msg: `Sconfitta! ${k.name} ha respinto l'assalto.` };
      }
    }

    if (action === 'annetti') {
      if (k.status !== 'alleato' || k.relation < 75 || st.stats.esercito < k.strength) {
        return { ok: false, msg: 'Serve Alleanza, Relazione ≥ 75 ed Esercito superiore al regno.' };
      }
      k.status = 'conquistato';
      this.applyStatDeltas({ tesoro: Math.round(k.wealth * 0.8), stabilita: 4, consenso: 4 });
      this.addLog('politica', `ANNESSIONE PACIFICA: ${k.name} si unisce volontariamente all'Impero!`);
      window.CoronaOmbra.State.saveToLocal();
      return { ok: true, msg: `${k.name} annesso pacificamente!` };
    }
  },

  buildTerritoryStructure(kingdomId, structId) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const k = window.CoronaOmbra.State.getKingdom(kingdomId);
    const sDef = D.TERRITORY_STRUCTURES.find(x => x.id === structId);
    if (!k || !sDef) return { ok: false, msg: 'Struttura non valida.' };
    if (k.status !== 'conquistato' && k.status !== 'alleato') {
      return { ok: false, msg: 'Puoi costruire solo in territori Alleati o Conquistati.' };
    }
    if (k.structures.includes(structId)) return { ok: false, msg: 'Struttura già presente qui.' };
    if (st.stats.tesoro < sDef.cost) return { ok: false, msg: `Servono ${sDef.cost} Oro.` };
    st.stats.tesoro -= sDef.cost;
    k.structures.push(structId);
    this.addLog('politica', `Costruito "${sDef.name}" in ${k.name}.`);
    window.CoronaOmbra.State.saveToLocal();
    return { ok: true, msg: `${sDef.name} costruita in ${k.name}!` };
  },

  // === CAPITAL UPGRADES & TECH ===
  buyCapitalUpgrade(upId) {
    const st = window.CoronaOmbra.State.current;
    const up = window.CoronaOmbra.DATA.CAPITAL_UPGRADES.find(u => u.id === upId);
    if (!up) return { ok: false, msg: 'Opera non trovata.' };
    const lvl = st.capitalUpgrades[upId] || 0;
    if (!up.repeatable && lvl >= 1) return { ok: false, msg: 'Opera già completata.' };
    const cost = Math.round(up.baseCost * (1 + lvl * 0.45));
    if (st.stats.tesoro < cost) return { ok: false, msg: `Servono ${cost} Oro.` };

    st.stats.tesoro -= cost;
    st.capitalUpgrades[upId] = lvl + 1;
    if (upId === 'caserme_cap') this.applyStatDeltas({ esercito: 18 });
    if (upId === 'monumento_trionfo') this.applyStatDeltas({ consenso: 10, timore: 8 });
    this.addLog('politica', `Capitale: completato "${up.name}" (Liv. ${st.capitalUpgrades[upId]}).`);
    window.CoronaOmbra.State.saveToLocal();
    return { ok: true, msg: `${up.name} (Liv. ${st.capitalUpgrades[upId]}) costruito!` };
  },

  researchTech(techId) {
    const st = window.CoronaOmbra.State.current;
    const t = window.CoronaOmbra.DATA.TECH_TREE.find(x => x.id === techId);
    if (!t) return { ok: false, msg: 'Tecnologia non trovata.' };
    if (st.researchedTechs.includes(techId)) return { ok: false, msg: 'Già ricercata.' };
    if (st.stats.tesoro < t.cost) return { ok: false, msg: `Servono ${t.cost} Oro.` };
    st.stats.tesoro -= t.cost;
    st.researchedTechs.push(techId);
    if (techId === 'falange_nera') this.applyStatDeltas({ esercito: 20 });
    this.addLog('politica', `Ricerca completata: ${t.name}.`);
    window.CoronaOmbra.State.saveToLocal();
    return { ok: true, msg: `Tecnologia "${t.name}" sbloccata!` };
  },

  chooseHeirSuccession(heirId) {
    const st = window.CoronaOmbra.State.current;
    const heir = st.heirs.find(h => h.id === heirId);
    if (!heir) return;
    st.sovereign.name = heir.name;
    st.sovereign.age = Math.max(14, heir.age);
    st.phase = st.sovereign.age < 18 ? 'REGGENZA' : 'REGNO';
    st.sovereign.outfit = st.sovereign.age < 18 ? 'regenza_giovanile' : 'gala_corte';
    st.heirs = st.heirs.filter(h => h.id !== heirId);
    this.applyStatDeltas({ stabilita: heir.legitimate ? 10 : -10, consenso: heir.legitimate ? 8 : -8 });
    this.addLog('politica', `SUCCESSIONE: ${heir.name} sale al trono! L'era dinastica continua.`);
    window.CoronaOmbra.State.saveToLocal();
  }
};
