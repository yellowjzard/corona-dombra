window.CoronaOmbra = window.CoronaOmbra || {};

window.CoronaOmbra.UI = {
  toast(msg, type = 'normal') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast ${type === 'danger' ? 'toast-danger' : type === 'gold' ? 'toast-gold' : ''}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  },

  renderAll() {
    this.renderTopHUD();
    this.renderChronicle();
    this.renderActiveView();
    const st = window.CoronaOmbra.State.current;
    if (st.pendingModalEvent) {
      this.openEventModal(st.pendingModalEvent);
    }
  },

  renderTopHUD() {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const sov = st.sovereign;

    const badge = document.getElementById('hud-phase-badge');
    badge.textContent = st.phase;
    badge.className = `chapter-badge ${st.phase === 'REGNO' ? 'regno' : ''}`;

    document.getElementById('hud-sovereign-title').textContent = `${sov.title} ${sov.name} (${sov.indole})`;
    document.getElementById('hud-age').textContent = `${sov.age} Anni`;
    document.getElementById('hud-date').textContent = `Anno ${st.year} — ${D.SEASONS[st.seasonIdx]}`;

    document.getElementById('stat-tesoro').textContent = st.stats.tesoro;
    document.getElementById('stat-consenso').textContent = st.stats.consenso;
    document.getElementById('bar-consenso').style.width = `${st.stats.consenso}%`;
    document.getElementById('stat-timore').textContent = st.stats.timore;
    document.getElementById('bar-timore').style.width = `${st.stats.timore}%`;
    document.getElementById('stat-stabilita').textContent = st.stats.stabilita;
    document.getElementById('bar-stabilita').style.width = `${st.stats.stabilita}%`;
    document.getElementById('stat-esercito').textContent = st.stats.esercito;
    document.getElementById('log-count').textContent = st.logs.length;

    const mini = document.getElementById('sovereign-mini-portrait');
    mini.innerHTML = window.CoronaOmbra.Assets.renderCharacterSVG(
      window.CoronaOmbra.State.getSovereignAsChar(),
      { portrait: true, width: 50, height: 50 }
    );

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === st.ui.activeView);
    });
  },

  renderChronicle() {
    const st = window.CoronaOmbra.State.current;
    const list = document.getElementById('chronicle-list');
    const filter = st.ui.logFilter || 'all';
    const items = filter === 'all' ? st.logs : st.logs.filter(l => l.cat === filter);

    list.innerHTML = items.map(l => `
      <div class="log-entry cat-${l.cat}">
        <div class="log-meta">Anno ${l.year} • ${l.season} • ${l.cat}</div>
        <div>${l.text}</div>
      </div>
    `).join('') || '<p class="text-dim">Nessuna voce registrata.</p>';
  },

  renderActiveView() {
    const st = window.CoronaOmbra.State.current;
    const container = document.getElementById('view-container');
    const v = st.ui.activeView;
    if (v === 'mappa') this.renderMapView(container);
    else if (v === 'capitale') this.renderCapitalView(container);
    else if (v === 'corte') this.renderCouncilView(container);
    else if (v === 'harem') this.renderHaremView(container);
    else this.renderCharactersPOVView(container);
  },

  // === 1. MAPPA DEL MONDO ===
  renderMapView(container) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const sel = window.CoronaOmbra.State.getKingdom(st.ui.selectedKingdomId) || st.kingdoms[0];

    const statusColors = {
      conquistato: '#2e8b57',
      alleato: '#d4af37',
      neutrale: '#586575',
      ostile: '#b82535'
    };

    const lines = [];
    st.kingdoms.forEach(k => {
      k.neighbors.forEach(nid => {
        if (k.id < nid) {
          const n = st.kingdoms.find(x => x.id === nid);
          if (n) lines.push(`<line x1="${k.x}" y1="${k.y}" x2="${n.x}" y2="${n.y}" stroke="#3b3247" stroke-width="2" stroke-dasharray="5,4"/>`);
        }
      });
    });

    const nodes = st.kingdoms.map(k => {
      const col = statusColors[k.status] || '#586575';
      const isSel = k.id === sel.id;
      return `
        <g class="kingdom-node" data-kingdom="${k.id}">
          <circle cx="${k.x}" cy="${k.y}" r="${isSel ? 28 : 23}" fill="${col}" stroke="${isSel ? '#f2d06b' : '#050407'}" stroke-width="${isSel ? 4 : 2.5}"/>
          <text x="${k.x}" y="${k.y + 4}" text-anchor="middle" fill="#050407" font-family="Cinzel,serif" font-size="11" font-weight="900">${k.strength}</text>
          <rect x="${k.x - 58}" y="${k.y + 28}" width="116" height="18" fill="#0b0a0e" stroke="#050407" stroke-width="1.5" opacity="0.9"/>
          <text x="${k.x}" y="${k.y + 40}" text-anchor="middle" fill="#f2ead9" font-size="10" font-weight="700">${k.name}</text>
        </g>
      `;
    }).join('');

    container.innerHTML = `
      <div class="grid-sidebar">
        <div class="comic-panel">
          <div class="comic-panel-header">
            <span>DOSSIER REGNO</span>
            <span class="tag tag-${sel.status === 'ostile' ? 'crimson' : sel.status === 'alleato' ? 'gold' : sel.status === 'conquistato' ? 'emerald' : 'dark'}">${sel.status}</span>
          </div>
          <div class="comic-panel-body">
            <h2 style="font-family:var(--font-display);color:var(--gold-bright);font-size:18px;">${sel.name}</h2>
            <p class="text-dim mt-1">Confina con: ${sel.neighbors.map(id => window.CoronaOmbra.State.getKingdom(id)?.name).join(', ')}</p>

            <div class="mini-stats mt-2">
              <div class="mini-stat"><div class="mini-stat-top"><span>Relazione</span><strong>${sel.relation}</strong></div></div>
              <div class="mini-stat"><div class="mini-stat-top"><span>Forza Militare</span><strong>${sel.strength}</strong></div></div>
              <div class="mini-stat"><div class="mini-stat-top"><span>Bottino / Ricchezza</span><strong>${sel.wealth} Oro</strong></div></div>
              <div class="mini-stat"><div class="mini-stat-top"><span>Strutture</span><strong>${sel.structures.length}/3</strong></div></div>
            </div>

            <div class="card-item mt-2">
              <div class="text-dim">Casata Reale:</div>
              <strong>${sel.princess}</strong>
            </div>

            <div class="flex-row mt-2">
              <button class="btn btn-secondary btn-sm" data-kaction="delegazione" data-kid="${sel.id}">Delegazione (60 Oro)</button>
              <button class="btn btn-primary btn-sm" data-kaction="matrimonio" data-kid="${sel.id}">Matrimonio Politico (120 Oro)</button>
              <button class="btn btn-danger btn-sm" data-kaction="attacca" data-kid="${sel.id}">Campagna Militare</button>
              <button class="btn btn-success btn-sm" data-kaction="annetti" data-kid="${sel.id}">Annessione Pacifica</button>
            </div>

            <div class="divider"></div>
            <div style="font-family:var(--font-display);font-size:12px;color:var(--gold);margin-bottom:6px;">STRUTTURE NEL TERRITORIO</div>
            <div class="flex-row">
              ${D.TERRITORY_STRUCTURES.map(s => {
                const built = sel.structures.includes(s.id);
                return `<button class="btn btn-xs ${built ? 'btn-success' : 'btn-secondary'}" ${built ? 'disabled' : ''} data-build-struct="${s.id}" data-kid="${sel.id}" title="${s.desc}">${built ? '✓ ' : ''}${s.name} (${s.cost})</button>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="comic-panel">
          <div class="comic-panel-header">
            <span>ATLANTE DEI DIECI REGNI</span>
            <span class="text-dim">Clicca un regno per agire</span>
          </div>
          <div class="world-map-wrap">
            <svg viewBox="0 0 820 480" width="100%" height="460" style="display:block;background:radial-gradient(circle at 48% 48%, #1d1826 0%, #0b0a0e 85%);">
              <!-- Sea & Borders -->
              <rect x="8" y="8" width="804" height="464" fill="none" stroke="#362f42" stroke-width="2" stroke-dasharray="10,6"/>
              ${lines.join('')}
              <!-- Imperial Capital -->
              <g>
                <line x1="390" y1="210" x2="350" y2="80" stroke="#d4af37" stroke-width="1.5" opacity="0.35"/>
                <line x1="390" y1="210" x2="540" y2="225" stroke="#d4af37" stroke-width="1.5" opacity="0.35"/>
                <line x1="390" y1="210" x2="115" y2="235" stroke="#d4af37" stroke-width="1.5" opacity="0.35"/>
                <line x1="390" y1="210" x2="360" y2="315" stroke="#d4af37" stroke-width="1.5" opacity="0.35"/>
                <polygon points="390,180 416,205 406,235 374,235 364,205" fill="#d4af37" stroke="#050407" stroke-width="3"/>
                <text x="390" y="253" text-anchor="middle" fill="#f2d06b" font-family="Cinzel,serif" font-size="11" font-weight="900">CAPITALE IMPERIALE</text>
              </g>
              ${nodes}
            </svg>
          </div>
          <div class="comic-panel-body flex-row" style="padding:8px 12px;">
            <span class="tag tag-gold">Alleato</span>
            <span class="tag tag-emerald">Conquistato</span>
            <span class="tag tag-crimson">Ostile (Rischio Contrattacco)</span>
            <span class="tag tag-dark">Neutrale</span>
          </div>
        </div>
      </div>
    `;
  },

  // === 2. CAPITALE, CITTÀ & GRANDI OPERE ===
  renderCapitalView(container) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;

    container.innerHTML = `
      <div class="grid-2">
        <div class="comic-panel">
          <div class="comic-panel-header"><span>POTENZIAMENTI CAPITALE &amp; MONUMENTI</span></div>
          <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:8px;">
            ${D.CAPITAL_UPGRADES.map(u => {
              const lvl = st.capitalUpgrades[u.id] || 0;
              const cost = Math.round(u.baseCost * (1 + lvl * 0.45));
              const maxed = !u.repeatable && lvl >= 1;
              return `
                <div class="card-item">
                  <div class="flex-between">
                    <strong>${u.name} <span class="tag tag-gold">Liv. ${lvl}</span></strong>
                    <button class="btn btn-sm ${maxed ? 'btn-success' : 'btn-primary'}" ${maxed ? 'disabled' : ''} data-cap-up="${u.id}">
                      ${maxed ? 'Completato' : `Costruisci (${cost} Oro)`}
                    </button>
                  </div>
                  <div class="text-dim">${u.desc}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="comic-panel">
            <div class="comic-panel-header"><span>EDITTI FISCALI</span></div>
            <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:8px;">
              ${D.TAX_EDICTS.map(e => `
                <div class="card-item" style="${st.taxEdict === e.id ? 'border-color:var(--gold);' : ''}">
                  <div class="flex-between">
                    <strong>${e.name}</strong>
                    <button class="btn btn-xs ${st.taxEdict === e.id ? 'btn-primary' : 'btn-secondary'}" data-edict="${e.id}">
                      ${st.taxEdict === e.id ? 'Attivo' : 'Applica'}
                    </button>
                  </div>
                  <div class="text-dim">${e.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="comic-panel">
            <div class="comic-panel-header"><span>RICERCA TECNOLOGICA</span></div>
            <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:8px;">
              ${D.TECH_TREE.map(t => {
                const done = st.researchedTechs.includes(t.id);
                return `
                  <div class="card-item">
                    <div class="flex-between">
                      <div><span class="tag tag-dark">${t.branch}</span> <strong>${t.name}</strong></div>
                      <button class="btn btn-xs ${done ? 'btn-success' : 'btn-primary'}" ${done ? 'disabled' : ''} data-tech="${t.id}">
                        ${done ? '✓ Ricercata' : `Ricerca (${t.cost} Oro)`}
                      </button>
                    </div>
                    <div class="text-dim">${t.desc}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="comic-panel">
            <div class="comic-panel-header"><span>EREDI &amp; TESTAMENTO DINASTICO</span></div>
            <div class="comic-panel-body">
              ${st.heirs.length === 0 ? '<p class="text-dim">Nessun erede ancora nato. Cerca un erede nell\'Harem o nei dialoghi POV.</p>' : st.heirs.map(h => `
                <div class="card-item mb-1">
                  <div class="flex-between">
                    <div>
                      <strong>${h.name}</strong> (${h.age} anni)
                      <span class="tag ${h.legitimate ? 'tag-gold' : 'tag-crimson'}">${h.legitimate ? 'Legittimo' : 'Segreto'}</span>
                      <div class="text-dim">Madre: ${h.motherName} • Tratto: ${h.trait}</div>
                    </div>
                    <button class="btn btn-xs btn-danger" data-succeed="${h.id}">Designa &amp; Abdica</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // === 3. CORTE, CONSIGLIO, SPIONAGGIO & TRIBUNALE ===
  renderCouncilView(container) {
    const st = window.CoronaOmbra.State.current;
    const council = st.characters.filter(c => (c.group === 'consiglio' || c.group === 'famiglia') && !c.imprisoned && !c.dead);
    const prisoners = st.characters.filter(c => c.imprisoned && !c.dead);

    container.innerHTML = `
      <div class="grid-2">
        <div class="comic-panel">
          <div class="comic-panel-header">
            <span>CONSIGLIO &amp; INDAGINI DI SPIONAGGIO</span>
            <span class="tag ${st.cooldowns.spyInvestigation > 0 ? 'tag-crimson' : 'tag-emerald'}">
              ${st.cooldowns.spyInvestigation > 0 ? `Cooldown: ${st.cooldowns.spyInvestigation} stag.` : 'Spie Pronte'}
            </span>
          </div>
          <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:10px;">
            ${council.map(c => `
              <div class="card-item">
                <div class="flex-row">
                  <div class="portrait-thumb">${window.CoronaOmbra.Assets.renderCharacterSVG(c, { portrait: true, width: 52, height: 52 })}</div>
                  <div style="flex:1;">
                    <div class="flex-between">
                      <strong>${c.name}</strong>
                      <span class="tag tag-dark">${c.role}</span>
                    </div>
                    <div class="text-dim">Lealtà ${c.lealta} • Affetto ${c.affetto} • Timore ${c.timore} • Ambizione ${c.ambizione}</div>
                    ${c.secretKnown ? `<div class="text-crimson" style="font-size:12px;margin-top:2px;">Segreto: ${c.secret}</div>` : '<div class="text-dim" style="font-size:11px;">Segreto non ancora svelato.</div>'}
                  </div>
                </div>
                <div class="flex-row">
                  <button class="btn btn-xs btn-secondary" data-spy="interroga" data-cid="${c.id}">Indaga (Spie)</button>
                  <button class="btn btn-xs btn-secondary" data-spy="ammonisci" data-cid="${c.id}">Ammonisci (${c.warned || 0})</button>
                  <button class="btn btn-xs btn-danger" data-spy="arresta" data-cid="${c.id}">Arresta</button>
                  <button class="btn btn-xs btn-primary" data-open-pov="${c.id}">Incontro POV</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="comic-panel">
            <div class="comic-panel-header"><span>CANDIDATI A CORTE</span></div>
            <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:8px;">
              ${st.candidates.length === 0 ? '<p class="text-dim">Nessun nuovo candidato questa stagione.</p>' : st.candidates.map((cand, idx) => `
                <div class="card-item">
                  <div class="flex-between">
                    <div>
                      <strong>${cand.name}</strong> — <span class="text-gold">${cand.role}</span>
                      <div class="text-dim">Tratti: ${cand.traits.join(', ')}</div>
                    </div>
                    <div class="flex-row">
                      <button class="btn btn-xs btn-success" data-cand-accept="${idx}">Accetta</button>
                      <button class="btn btn-xs btn-danger" data-cand-reject="${idx}">Respingi</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="comic-panel">
            <div class="comic-panel-header"><span>TRIBUNALE &amp; SEGRETE (${prisoners.length})</span></div>
            <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:10px;">
              ${prisoners.length === 0 ? '<p class="text-dim">Le segrete sono vuote.</p>' : prisoners.map(p => `
                <div class="card-item" style="border-color:var(--crimson);">
                  <div class="flex-row">
                    <div class="portrait-thumb">${window.CoronaOmbra.Assets.renderCharacterSVG(p, { portrait: true, width: 52, height: 52 })}</div>
                    <div style="flex:1;">
                      <strong>${p.name}</strong> <span class="tag tag-crimson">In Catenelle</span>
                      <div class="text-dim">${p.secretKnown ? p.secret : 'Accusa in attesa di confessione'}</div>
                    </div>
                  </div>
                  <div class="flex-row">
                    <button class="btn btn-xs btn-danger" data-verdict="morte" data-cid="${p.id}">Condanna a Morte</button>
                    <button class="btn btn-xs btn-success" data-verdict="grazia" data-cid="${p.id}">Concedi Grazia</button>
                    <button class="btn btn-xs btn-primary" data-verdict="riscatto" data-cid="${p.id}">Chiedi Riscatto (120 Oro)</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // === 4. HAREM & PLANIMETRIA STANZE ===
  renderHaremView(container) {
    const st = window.CoronaOmbra.State.current;
    const haremChars = st.characters.filter(c => (c.group === 'harem' || c.id === 'cameriera_clara') && !c.imprisoned && !c.dead);

    container.innerHTML = `
      <div class="grid-2">
        <div class="comic-panel">
          <div class="comic-panel-header">
            <span>PLANIMETRIA ALA IMPERIALE</span>
            <span class="text-dim">Prossimità = Influenza &amp; Eredi</span>
          </div>
          <div class="comic-panel-body">
            <div class="floorplan-grid">
              ${st.haremRooms.map(r => {
                const occ = r.occupantId === 'SOVEREIGN'
                  ? window.CoronaOmbra.State.getSovereignAsChar()
                  : (r.occupantId ? window.CoronaOmbra.State.getChar(r.occupantId) : null);
                const cost = 75 * r.level;
                return `
                  <div class="room-tile ${r.isSovereign ? 'sovereign-room' : `prox-${r.prox}`}">
                    <div>
                      <div class="flex-between">
                        <strong style="font-size:11px;font-family:var(--font-display);color:var(--gold-bright);">${r.name}</strong>
                        <span class="tag tag-dark">Lv.${r.level}</span>
                      </div>
                      <div class="text-dim" style="font-size:10px;margin-top:2px;">${r.isSovereign ? 'Centro Dinastico' : `Distanza: ${r.prox}`}</div>
                    </div>

                    ${occ ? `
                      <div class="flex-row" style="gap:6px;margin-top:4px;">
                        <div class="portrait-thumb" style="width:36px;height:36px;">
                          ${window.CoronaOmbra.Assets.renderCharacterSVG(occ, { portrait: true, width: 36, height: 36 })}
                        </div>
                        <div style="font-size:11px;line-height:1.2;">
                          <strong>${occ.name}</strong>
                          ${!r.isSovereign ? `<div class="text-dim">Affetto ${occ.affetto}</div>` : ''}
                        </div>
                      </div>
                    ` : '<div class="text-dim" style="font-size:11px;">Stanza vuota</div>'}

                    ${!r.isSovereign ? `
                      <div class="flex-between" style="gap:4px;margin-top:4px;">
                        <select data-room-assign="${r.id}" style="font-size:10px;padding:2px 4px;max-width:115px;">
                          <option value="">-- Assegna --</option>
                          ${haremChars.map(hc => `<option value="${hc.id}" ${r.occupantId === hc.id ? 'selected' : ''}>${hc.name}</option>`).join('')}
                        </select>
                        ${r.level < r.maxLevel ? `<button class="btn btn-xs btn-secondary" data-room-up="${r.id}">+${cost}g</button>` : ''}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="comic-panel">
          <div class="comic-panel-header"><span>GERARCHIA HAREM &amp; TEST DI FEDELTÀ</span></div>
          <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:10px;">
            ${st.characters.filter(c => c.group === 'harem' && !c.imprisoned && !c.dead).map(c => {
              const outfit = window.CoronaOmbra.DATA.OUTFITS[c.outfit];
              return `
                <div class="card-item">
                  <div class="flex-row">
                    <div class="portrait-thumb">${window.CoronaOmbra.Assets.renderCharacterSVG(c, { portrait: true, width: 52, height: 52 })}</div>
                    <div style="flex:1;">
                      <div class="flex-between">
                        <strong>${c.name}</strong>
                        <span class="tag tag-gold">${c.haremRank || 'Dama'} • ${c.bondType || 'Legame'}</span>
                      </div>
                      <div class="text-dim">Affetto ${c.affetto} • Lealtà ${c.lealta} • Timore ${c.timore} • Ama: ${c.likes} / Odia: ${c.dislikes}</div>
                      <div style="font-size:11px;margin-top:2px;">Abito: <strong class="text-gold">${outfit ? outfit.name : c.outfit}</strong> ${c.pregnant ? '<span class="tag tag-crimson">In attesa</span>' : ''}</div>
                    </div>
                  </div>
                  <div class="flex-row">
                    <button class="btn btn-xs btn-primary" data-open-pov="${c.id}">Incontro POV</button>
                    <button class="btn btn-xs btn-secondary" data-harem-test="${c.id}">Test di Fedeltà (Marcus)</button>
                    ${c.haremRank !== 'Imperatrice' ? `<button class="btn btn-xs btn-danger" data-harem-grant="${c.id}">Concedi a Ufficiale</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // === 5. PERSONAGGI, GUARDAROBA & INCONTRI POV ===
  renderCharactersPOVView(container) {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const activeChars = st.characters.filter(c => !c.dead && c.group !== 'esilio');
    let sel = window.CoronaOmbra.State.getChar(st.ui.selectedCharId);
    if (!sel || sel.dead) {
      sel = activeChars[0];
      st.ui.selectedCharId = sel.id;
    }

    const locId = st.ui.povLocation || 'camera';
    const currentOutfit = D.OUTFITS[sel.outfit];
    const lastDlg = st.ui.lastDialogue && st.ui.lastDialogue.speaker === sel.name
      ? st.ui.lastDialogue
      : {
          caption: `Incontri ${sel.name} presso: ${D.LOCATIONS.find(l => l.id === locId)?.name}. Indossa "${currentOutfit?.name}".`,
          speech: sel.imprisoned
            ? '"Le catene mordono i polsi, Altezza... che volete ancora da me?"'
            : `"Sono alla vostra presenza, ${st.sovereign.title}. Di cosa volete discutere?"`,
          moodNote: ''
        };

    const outfitsByCat = {
      potere: Object.values(D.OUTFITS).filter(o => o.category === 'potere'),
      seduzione: Object.values(D.OUTFITS).filter(o => o.category === 'seduzione'),
      disagio: Object.values(D.OUTFITS).filter(o => o.category === 'disagio')
    };

    container.innerHTML = `
      <div class="grid-pov">
        <!-- ROSTER -->
        <div class="comic-panel">
          <div class="comic-panel-header"><span>PERSONAGGI PERSISTENTI (${activeChars.length})</span></div>
          <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:6px;max-height:760px;overflow-y:auto;">
            ${activeChars.map(c => `
              <div class="char-row ${c.id === sel.id ? 'selected' : ''}" data-select-char="${c.id}">
                <div class="portrait-thumb">${window.CoronaOmbra.Assets.renderCharacterSVG(c, { portrait: true, width: 52, height: 52 })}</div>
                <div style="flex:1;min-width:0;">
                  <div class="flex-between">
                    <strong style="font-size:13px;">${c.name}</strong>
                    ${c.pregnant ? '<span class="tag tag-crimson">Incinta</span>' : ''}
                    ${c.imprisoned ? '<span class="tag tag-crimson">Segrete</span>' : ''}
                  </div>
                  <div class="text-dim" style="font-size:11px;">${c.role} • ${c.age} anni</div>
                  <div style="font-size:10px;color:var(--gold);">Aff ${c.affetto} | Lea ${c.lealta} | Tim ${c.timore}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- POV STAGE + WARDROBE + MEMORY -->
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="pov-stage">
            <div class="pov-backdrop">${window.CoronaOmbra.Assets.renderLocationBackdropSVG(locId, currentOutfit?.category || 'potere')}</div>

            <div class="pov-overlay-top">
              <div class="pov-location-bar">
                ${D.LOCATIONS.map(l => `
                  <button class="btn btn-xs ${locId === l.id ? 'btn-primary' : 'btn-secondary'}" data-pov-loc="${l.id}">${l.name}</button>
                `).join('')}
              </div>
              <span class="tag tag-gold">${currentOutfit ? currentOutfit.name : ''}</span>
            </div>

            <div class="pov-character-layer">
              ${window.CoronaOmbra.Assets.renderCharacterSVG(sel, { portrait: false, width: 240, height: 260, className: 'pov-character-svg' })}
            </div>

            <div class="pov-narrative-layer">
              <div class="comic-caption-box">${lastDlg.caption}</div>
              <div class="speech-bubble">
                <div class="speech-speaker">
                  <span>${sel.name} — ${sel.role}</span>
                  <span>${lastDlg.moodNote || ''}</span>
                </div>
                <div>${lastDlg.speech}</div>
              </div>
            </div>
          </div>

          <!-- DIALOGUE ACTIONS -->
          <div class="comic-panel">
            <div class="comic-panel-header"><span>DIALOGO LIBERO &amp; AZIONI DI PALAZZO</span></div>
            <div class="comic-panel-body">
              <div class="flex-row">
                <button class="btn btn-sm btn-primary" data-dlg="amore" data-cid="${sel.id}">Parla d'Amore / Seduzione</button>
                <button class="btn btn-sm btn-secondary" data-dlg="politica" data-cid="${sel.id}">Consigli Politici</button>
                <button class="btn btn-sm btn-secondary" data-dlg="voci" data-cid="${sel.id}">Chiedi Voci / Pettegolezzi</button>
                <button class="btn btn-sm btn-danger" data-dlg="pressione" data-cid="${sel.id}">Metti sotto Pressione</button>
                ${sel.gender === 'F' ? `<button class="btn btn-sm btn-primary" data-dlg="erede" data-cid="${sel.id}">Intimità / Cerca Erede</button>` : ''}
                <button class="btn btn-sm btn-danger" data-dlg="forza" data-cid="${sel.id}">Imporsi con la Forza</button>
              </div>
              ${sel.group === 'palazzo' && sel.gender === 'F' ? `
                <div class="divider"></div>
                <div class="flex-row">
                  <span class="text-dim">Azioni Personale:</span>
                  <button class="btn btn-xs btn-secondary" data-dlg="camera_segreto" data-cid="${sel.id}">Porta in Camera (In Segreto)</button>
                  <button class="btn btn-xs btn-danger" data-dlg="camera_pubblico" data-cid="${sel.id}">Porta in Camera (Alla Luce del Sole)</button>
                  <button class="btn btn-xs btn-success" data-dlg="ammetti_harem" data-cid="${sel.id}">Ammetti nell'Harem</button>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- WARDROBE SYSTEM -->
          <div class="comic-panel">
            <div class="comic-panel-header">
              <span>GUARDAROBA IMPOSTO (POTERE • SEDUZIONE • DISAGIO)</span>
              <span class="text-dim">Ama: ${sel.likes} | Odia: ${sel.dislikes}</span>
            </div>
            <div class="comic-panel-body">
              <div class="grid-3">
                <div>
                  <div style="font-size:11px;font-weight:700;color:var(--gold);margin-bottom:5px;">POTERE &amp; ONORE</div>
                  <div style="display:flex;flex-direction:column;gap:5px;">
                    ${outfitsByCat.potere.map(o => `
                      <button class="btn btn-xs ${sel.outfit === o.id ? 'btn-primary' : 'btn-secondary'}" data-assign-outfit="${o.id}" data-cid="${sel.id}" title="${o.desc}">${o.name}</button>
                    `).join('')}
                  </div>
                </div>
                <div>
                  <div style="font-size:11px;font-weight:700;color:var(--crimson-bright);margin-bottom:5px;">SEDUZIONE &amp; ALCOVA</div>
                  <div style="display:flex;flex-direction:column;gap:5px;">
                    ${outfitsByCat.seduzione.map(o => `
                      <button class="btn btn-xs ${sel.outfit === o.id ? 'btn-primary' : 'btn-secondary'}" data-assign-outfit="${o.id}" data-cid="${sel.id}" title="${o.desc}">${o.name}</button>
                    `).join('')}
                  </div>
                </div>
                <div>
                  <div style="font-size:11px;font-weight:700;color:var(--text-dim);margin-bottom:5px;">DISAGIO &amp; UMILIAZIONE</div>
                  <div style="display:flex;flex-direction:column;gap:5px;">
                    ${outfitsByCat.disagio.map(o => `
                      <button class="btn btn-xs ${sel.outfit === o.id ? 'btn-danger' : 'btn-secondary'}" data-assign-outfit="${o.id}" data-cid="${sel.id}" title="${o.desc}">${o.name}</button>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- PERSISTENT SHEET & MEMORY -->
          <div class="comic-panel">
            <div class="comic-panel-header"><span>SCHEDA PERSISTENTE &amp; MEMORIA</span></div>
            <div class="comic-panel-body">
              <div class="mini-stats mb-2" style="grid-template-columns:repeat(4,1fr);">
                <div class="mini-stat"><div class="mini-stat-top"><span>Lealtà</span><strong>${sel.lealta}</strong></div></div>
                <div class="mini-stat"><div class="mini-stat-top"><span>Affetto</span><strong>${sel.affetto}</strong></div></div>
                <div class="mini-stat"><div class="mini-stat-top"><span>Timore</span><strong>${sel.timore}</strong></div></div>
                <div class="mini-stat"><div class="mini-stat-top"><span>Ambizione</span><strong>${sel.ambizione}</strong></div></div>
              </div>
              <div class="mb-1"><strong>Tratti:</strong> ${sel.traits.map(t => `<span class="tag tag-dark">${t}</span>`).join(' ')}</div>
              <div class="mb-2"><strong>Segreto:</strong> ${sel.secretKnown ? `<span class="text-crimson">${sel.secret}</span>` : '<span class="text-dim">Ancora nascosto (usa Spie o Pressione).</span>'}</div>
              <div class="text-dim"><strong>Memoria:</strong></div>
              <ul style="padding-left:18px;font-size:12px;color:var(--ivory-muted);margin-top:4px;">
                ${(sel.memory || []).map(m => `<li>${m}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // === MODALS ===
  openEventModal(ev) {
    const backdrop = document.getElementById('modal-backdrop');
    const panel = document.getElementById('modal-panel');
    const livia = window.CoronaOmbra.State.getChar('madre_livia');
    const valeria = window.CoronaOmbra.State.getChar('tutrice_valeria');

    panel.innerHTML = `
      <div class="comic-panel-header">
        <span>EVENTO DINASTICO — ${ev.isCoronation ? 'INCORONAZIONE' : 'REGGENZA'}</span>
      </div>
      <div class="comic-panel-body">
        <div class="flex-row mb-2" style="justify-content:center;gap:20px;">
          ${livia ? `<div style="text-align:center;">${window.CoronaOmbra.Assets.renderCharacterSVG(livia, { width: 120, height: 130 })}<div class="text-dim">Madre Livia</div></div>` : ''}
          ${valeria ? `<div style="text-align:center;">${window.CoronaOmbra.Assets.renderCharacterSVG(valeria, { width: 120, height: 130 })}<div class="text-dim">Tutrice Valeria</div></div>` : ''}
        </div>
        <h2 style="font-family:var(--font-display);color:var(--gold-bright);margin-bottom:8px;">${ev.title}</h2>
        <div class="comic-caption-box mb-2">${ev.narrative}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ev.choices.map((ch, idx) => `
            <button class="btn btn-primary" data-regency-choice="${idx}">${ch.label}</button>
          `).join('')}
        </div>
      </div>
    `;
    backdrop.classList.remove('hidden');
  },

  openSovereignModal() {
    const st = window.CoronaOmbra.State.current;
    const D = window.CoronaOmbra.DATA;
    const sov = st.sovereign;
    const backdrop = document.getElementById('modal-backdrop');
    const panel = document.getElementById('modal-panel');
    const sovOutfits = Object.values(D.OUTFITS).filter(o => o.category === 'sovrano');

    panel.innerHTML = `
      <div class="comic-panel-header">
        <span>PERSONALIZZAZIONE &amp; GUARDAROBA DEL SOVRANO</span>
        <button class="btn-icon" id="btn-close-modal">✕</button>
      </div>
      <div class="comic-panel-body">
        <div class="grid-2">
          <div style="text-align:center;background:#0e0c12;border:2px solid #050407;padding:12px;">
            <div id="sov-preview-svg">${window.CoronaOmbra.Assets.renderCharacterSVG(window.CoronaOmbra.State.getSovereignAsChar(), { width: 220, height: 240 })}</div>
            <div class="text-gold mt-1" style="font-family:var(--font-display);">${sov.title} ${sov.name} (${sov.age} anni)</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label>Nome Sovrano <input type="text" id="sov-name" value="${sov.name}" style="width:100%;"/></label>
            <label>Titolo
              <select id="sov-title" style="width:100%;">
                <option value="Imperatore" ${sov.title === 'Imperatore' ? 'selected' : ''}>Imperatore</option>
                <option value="Dittatore" ${sov.title === 'Dittatore' ? 'selected' : ''}>Dittatore</option>
              </select>
            </label>
            <label>Indole Dominante
              <select id="sov-indole" style="width:100%;">
                ${D.INDOLI.map(i => `<option value="${i.id}" ${sov.indole === i.id ? 'selected' : ''}>${i.name}</option>`).join('')}
              </select>
            </label>
            <label>Carnagione
              <select id="sov-skin" style="width:100%;">
                ${D.SOVEREIGN_APPEARANCE.skins.map(s => `<option value="${s.id}" ${sov.skin === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
              </select>
            </label>
            <label>Acconciatura
              <select id="sov-hair" style="width:100%;">
                ${D.SOVEREIGN_APPEARANCE.hairs.map(h => `<option value="${h.id}" ${sov.hair === h.id ? 'selected' : ''}>${h.name}</option>`).join('')}
              </select>
            </label>
            <label>Colore Capelli
              <select id="sov-haircolor" style="width:100%;">
                ${D.SOVEREIGN_APPEARANCE.hairColors.map(hc => `<option value="${hc.id}" ${sov.hairColor === hc.id ? 'selected' : ''}>${hc.name}</option>`).join('')}
              </select>
            </label>
            <label>Barba / Cicatrici
              <select id="sov-mark" style="width:100%;">
                ${D.SOVEREIGN_APPEARANCE.marks.map(m => `<option value="${m.id}" ${sov.mark === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
              </select>
            </label>
            <label>Guardaroba Imperiale
              <select id="sov-outfit" style="width:100%;">
                ${sovOutfits.map(o => `<option value="${o.id}" ${sov.outfit === o.id ? 'selected' : ''}>${o.name}</option>`).join('')}
              </select>
            </label>
            <button class="btn btn-primary mt-1" id="btn-save-sov">Applica Aspetto &amp; Abito</button>
          </div>
        </div>
      </div>
    `;
    backdrop.classList.remove('hidden');
  },

  openSaveModal() {
    const backdrop = document.getElementById('modal-backdrop');
    const panel = document.getElementById('modal-panel');
    panel.innerHTML = `
      <div class="comic-panel-header">
        <span>ARCHIVIO PARTITA (LOCALSTORAGE &amp; JSON)</span>
        <button class="btn-icon" id="btn-close-modal">✕</button>
      </div>
      <div class="comic-panel-body" style="display:flex;flex-direction:column;gap:10px;">
        <div class="flex-row">
          <button class="btn btn-primary" id="btn-export-json">Esporta Salvataggio JSON</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            Importa JSON <input type="file" id="input-import-json" accept=".json" style="display:none;"/>
          </label>
          <button class="btn btn-danger" id="btn-new-game">Nuova Partita (14 Anni)</button>
        </div>
        <p class="text-dim">Ogni tua azione viene salvata automaticamente in locale sul browser (<code>localStorage</code>).</p>
      </div>
    `;
    backdrop.classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }
};
