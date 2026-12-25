window.CoronaOmbra = window.CoronaOmbra || {};

window.CoronaOmbra.App = {
  init() {
    window.CoronaOmbra.State.init();
    this.bindEvents();
    window.CoronaOmbra.UI.renderAll();
  },

  bindEvents() {
    const UI = window.CoronaOmbra.UI;
    const Engine = window.CoronaOmbra.Engine;
    const State = window.CoronaOmbra.State;

    // Top HUD buttons
    document.getElementById('btn-next-season').addEventListener('click', () => {
      Engine.advanceSeason();
      UI.toast('Nuova stagione iniziata.', 'gold');
      UI.renderAll();
    });

    document.getElementById('btn-toggle-log').addEventListener('click', () => {
      document.getElementById('chronicle-drawer').classList.toggle('open');
    });
    document.getElementById('btn-close-log').addEventListener('click', () => {
      document.getElementById('chronicle-drawer').classList.remove('open');
    });

    document.getElementById('btn-sovereign-custom').addEventListener('click', () => UI.openSovereignModal());
    document.getElementById('sovereign-mini-portrait').addEventListener('click', () => UI.openSovereignModal());
    document.getElementById('btn-save-modal').addEventListener('click', () => UI.openSaveModal());

    // Chronicle filters
    document.querySelectorAll('.chronicle-filters .chip').forEach(ch => {
      ch.addEventListener('click', () => {
        document.querySelectorAll('.chronicle-filters .chip').forEach(x => x.classList.remove('active'));
        ch.classList.add('active');
        State.current.ui.logFilter = ch.dataset.filter;
        UI.renderChronicle();
      });
    });

    // 5 Main Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        State.current.ui.activeView = tab.dataset.view;
        State.saveToLocal();
        UI.renderAll();
      });
    });

    // Delegated clicks in View Container
    document.getElementById('view-container').addEventListener('click', e => {
      const target = e.target.closest('[data-kingdom], [data-kaction], [data-build-struct], [data-cap-up], [data-edict], [data-tech], [data-succeed], [data-spy], [data-cand-accept], [data-cand-reject], [data-verdict], [data-room-up], [data-harem-test], [data-harem-grant], [data-select-char], [data-open-pov], [data-pov-loc], [data-dlg], [data-assign-outfit]');
      if (!target) return;

      if (target.dataset.kingdom) {
        State.current.ui.selectedKingdomId = target.dataset.kingdom;
        UI.renderAll();
      } else if (target.dataset.kaction) {
        const res = Engine.kingdomAction(target.dataset.kid, target.dataset.kaction);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.buildStruct) {
        const res = Engine.buildTerritoryStructure(target.dataset.kid, target.dataset.buildStruct);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.capUp) {
        const res = Engine.buyCapitalUpgrade(target.dataset.capUp);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.edict) {
        State.current.taxEdict = target.dataset.edict;
        Engine.addLog('politica', `Editto fiscale cambiato in: ${target.dataset.edict}.`);
        State.saveToLocal();
        UI.renderAll();
      } else if (target.dataset.tech) {
        const res = Engine.researchTech(target.dataset.tech);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.succeed) {
        Engine.chooseHeirSuccession(target.dataset.succeed);
        UI.toast('Successione completata!', 'gold');
        UI.renderAll();
      } else if (target.dataset.spy) {
        const res = Engine.spyAction(target.dataset.cid, target.dataset.spy);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.candAccept !== undefined) {
        Engine.acceptCandidate(Number(target.dataset.candAccept), true);
        UI.toast('Candidato ammesso a corte.', 'gold');
        UI.renderAll();
      } else if (target.dataset.candReject !== undefined) {
        Engine.acceptCandidate(Number(target.dataset.candReject), false);
        UI.toast('Candidato respinto.');
        UI.renderAll();
      } else if (target.dataset.verdict) {
        Engine.tribunalVerdict(target.dataset.cid, target.dataset.verdict);
        UI.toast('Sentenza eseguita.', 'gold');
        UI.renderAll();
      } else if (target.dataset.roomUp) {
        const res = Engine.upgradeHaremRoom(target.dataset.roomUp);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.haremTest) {
        const res = Engine.testHaremLoyalty(target.dataset.haremTest);
        UI.toast(res.msg, res.resisted ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.haremGrant) {
        const res = Engine.grantCourtesanToOfficer(target.dataset.haremGrant);
        UI.toast(res.msg, res.ok ? 'gold' : 'danger');
        UI.renderAll();
      } else if (target.dataset.selectChar) {
        State.current.ui.selectedCharId = target.dataset.selectChar;
        State.current.ui.lastDialogue = null;
        UI.renderAll();
      } else if (target.dataset.openPov) {
        State.current.ui.selectedCharId = target.dataset.openPov;
        State.current.ui.activeView = 'personaggi';
        State.current.ui.lastDialogue = null;
        UI.renderAll();
      } else if (target.dataset.povLoc) {
        State.current.ui.povLocation = target.dataset.povLoc;
        UI.renderAll();
      } else if (target.dataset.dlg) {
        Engine.performDialogue(target.dataset.cid, target.dataset.dlg, State.current.ui.povLocation);
        UI.renderAll();
      } else if (target.dataset.assignOutfit) {
        const res = Engine.assignOutfit(target.dataset.cid, target.dataset.assignOutfit, State.current.ui.povLocation);
        UI.toast(res.msg, res.scandalTriggered ? 'danger' : 'gold');
        UI.renderAll();
      }
    });

    // Room assignment dropdown change
    document.getElementById('view-container').addEventListener('change', e => {
      if (e.target.dataset.roomAssign) {
        const charId = e.target.value;
        if (charId) {
          Engine.assignHaremRoom(charId, e.target.dataset.roomAssign);
          UI.toast('Stanza Harem aggiornata.', 'gold');
          UI.renderAll();
        }
      }
    });

    // Modal delegation
    document.getElementById('modal-panel').addEventListener('click', e => {
      if (e.target.id === 'btn-close-modal') {
        UI.closeModal();
      } else if (e.target.dataset.regencyChoice !== undefined) {
        const ev = State.current.pendingModalEvent;
        Engine.resolveRegencyChoice(ev, Number(e.target.dataset.regencyChoice));
        UI.closeModal();
        UI.renderAll();
      } else if (e.target.id === 'btn-save-sov') {
        const sov = State.current.sovereign;
        sov.name = document.getElementById('sov-name').value.trim() || 'Giuliano';
        sov.title = document.getElementById('sov-title').value;
        sov.indole = document.getElementById('sov-indole').value;
        sov.skin = document.getElementById('sov-skin').value;
        sov.hair = document.getElementById('sov-hair').value;
        sov.hairColor = document.getElementById('sov-haircolor').value;
        sov.mark = document.getElementById('sov-mark').value;
        sov.outfit = document.getElementById('sov-outfit').value;
        State.saveToLocal();
        UI.closeModal();
        UI.toast('Aspetto e guardaroba del Sovrano aggiornati!', 'gold');
        UI.renderAll();
      } else if (e.target.id === 'btn-export-json') {
        const blob = new Blob([State.exportJSON()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `corona_dombra_anno_${State.current.year}.json`;
        a.click();
        UI.toast('Salvataggio JSON esportato!', 'gold');
      } else if (e.target.id === 'btn-new-game') {
        State.resetNewGame();
        UI.closeModal();
        UI.toast('Nuova partita dinastica avviata.', 'gold');
        UI.renderAll();
      }
    });

    document.getElementById('modal-panel').addEventListener('change', e => {
      if (e.target.id === 'input-import-json' && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = ev => {
          try {
            State.importJSON(ev.target.result);
            UI.closeModal();
            UI.toast('Partita importata con successo!', 'gold');
            UI.renderAll();
          } catch (err) {
            UI.toast(err.message, 'danger');
          }
        };
        reader.readAsText(e.target.files[0]);
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.CoronaOmbra.App.init();
});
