# Cartella `assets/` — Corona d'Ombra

Struttura predisposta per illustratori o generatori esterni:
- `assets/portraits/<id_personaggio>.png` (o `<id_personaggio>_<id_abito>.png`)
- `assets/scenes/<id_luogo>.png` (`camera`, `alcova`, `giardini`, `terme`, `citta`, `consiglio`, `segrete`)

Il sistema di rendering (`js/assets.js`) tenta il caricamento dal manifest e, in assenza di file esterni (o offline / `file://`), genera automaticamente ritratti e scene POV ad alta definizione su Canvas in stile **pittura a olio scura / graphic novel cinematografica**, garantendo zero immagini rotte.
