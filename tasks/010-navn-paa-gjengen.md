# Task 010: Navn på gjengen i smakerunden

## Metadata

| Field | Value |
|-------|-------|
| Status | pending |
| Created | 2026-12-10 |
| Completed | - |

## Kort fortalt

Verten kan gi gjengen et navn, for eksempel «Knowit Trondheim», når smakerunden startes, og rette det på
storskjermen til runden er i gang. Navnet erstatter «kontoret» på storskjermen, mobilene og bildet av resultatet:
«Knowit Trondheims favoritt». Uten navn står det «Gjengen». Navnet lagres med runden i sju dager, og
personverntekstene sier det. Rundt en halvtime, og Marius' gjennomgang og utrullingen kommer i tillegg.

```mermaid
flowchart LR
  start["Start smakerunde<br/>index.html"]:::endret -->|gjeng| api["API-et<br/>smakerunde.mjs"]:::endret
  stor["Storskjermen før start<br/>vert.html"]:::endret -->|POST /KODE/gjeng| api
  api --> mob["Mobilene<br/>smak.html"]:::endret
  api --> stor
  navn["gjeng.mjs<br/>navn og eierform"]:::ny --> mob
  navn --> stor
  classDef ny fill:#E1F5EE,stroke:#0F6E56,color:#085041
  classDef endret fill:#EEEDFE,stroke:#534AB7,color:#3C3489
```

## Utgangspunktet

Storskjermen, mobilene og bildet av resultatet sier «Kontorets snitt», «Kontorets favoritt», «Kontoret: 3,75» og
«Kontorets juleølsmaking» (`site/vert.html` og `site/smak.html`, fem steder), og README sier «kontorets favoritt».
Siden er offentlig og brukes også av venner og familie, der «kontoret» er feil.

## Description

**API-et** (`api/_lib/smakerunde.mjs`):

- Runden får feltet `gjeng`: tekst, trimmet og kuttet ved 30 tegn (`MAKS.gjeng`), og tom tekst når det mangler
  eller ikke er tekst. `lagRunde` leser det fra forespørselen.
- `visRunde` og `regnUt` sender `gjeng` med, så både `GET /KODE` og `GET /KODE/resultater` har det. Runder som ble
  laget før feltet fantes, gir tom tekst.
- Ny rute `POST /KODE/gjeng` med `{ vertNokkel, gjeng }`: bare verten (403 ellers), og bare før runden er startet
  eller avsluttet (409 «Navnet kan bare endres før runden starter.»). En runde kan avsluttes uten å være startet,
  så begge sjekkes. Den skrives med `lagreRunde`, så to vinduer ikke skriver over hverandre. Kommer en annen
  endring først, leses runden på nytt som i `neste`: er den nå startet eller avsluttet, svarer ruten med meldingen
  over, ellers med konflikten. Ruten står i rutetabellen og går derfor gjennom sikringene før lageret: ugyldig kode
  gir 404, bremsen 429 og nødbryteren 503. CORS tillater allerede POST.

**Navnet i tekstene** (`site/gjeng.mjs`, ny, uten tilgang til siden så den testes for seg): `gjengen(navn)` gir
navnet, eierformen først i en tekst og eierformen midt i en setning:

| Navn | Vises som | Først i tekst | Midt i setning |
|---|---|---|---|
| (tomt) | Gjengen | Gjengens | gjengens |
| Knowit Trondheim | Knowit Trondheim | Knowit Trondheims | Knowit Trondheims |
| Mats, Felix, KNOWIT SALES | som skrevet | Mats', Felix', KNOWIT SALES' | det samme |

**Siden** (`site/index.html`): et felt «Navn på gjengen (valgfritt)» over «Start smakerunde», med «Gjengen» som
eksempel og høyst 30 tegn, og hjelpeteksten «Vises på storskjermen og mobilene, og lagres med runden i sju dager.»
Navnet sendes med når runden lages. Siden husker ikke navnet til neste gang.

**Storskjermen** (`site/vert.html`). Storskjermen henter `res` fra resultatene hvert 5. sekund, og alt som viser
navnet, leser `res.gjeng ?? ""`, ikke `runde`, som bare hentes ved start:

- Før start ser verten et felt med navnet og en knapp «Lagre navnet». Feltet fylles første gang det vises, og
  ellers bare når det ikke har fokus, så pollingen ikke tar teksten verten skriver. Etter lagring tegnes
  storskjermen på nytt med svaret. Feil vises i feilfeltet som i dag. Feltet vises bare for verten og bare før
  start (`fase === "for"`).
- Undertittelen settes i `tegn()`: «Smakerunde · Knowit Trondheim · 10 øl» når navnet er satt, ellers som i dag.
- Forklaringen «Kontorets snitt» får en `id` og blir eierformen + «snitt». «Kontorets favoritt» blir eierformen +
  «favoritt», og tittelen på bildet eierformen + «juleølsmaking», tilpasset bredden med `tilpass` som de andre
  tekstene på bildet.
- Navnet settes inn med `esc` der det går i `innerHTML` (etiketten på sammendragskortene, som i dag ikke escapes),
  og som vanlig tekst med `textContent` og på bildet.

**Mobilene** (`site/smak.html`): «Kontoret: 3,75 (4)» blir «Knowit Trondheim: 3,75 (4)», satt inn med `esc` fordi
lista bygges med `innerHTML`. «kontorets snitt» i statusteksten blir eierformen midt i setningen.

**Personvern og docs.** Regelen i CLAUDE.md og «Hva som lagres» i README sier at navnet på gjengen også lagres i
sju dager. README om sammendraget sier «gjengens favoritt», og om «Smak sammen» at runden kan få et navn. Teksten på
mobilen om kallenavn, karakterer og kommentarer gjelder deltakerens egne data og blir stående. Røyktesten i
`docs/deploy.md` får et kall som setter navnet.

**Testene:**

- `tests/smakerunde.test.mjs`: navnet lagres, trimmes og kuttes ved 30 tegn, og tall eller objekter blir tom tekst.
  Deltakere uten vertnøkkel ser det i `GET /KODE` og i resultatene. `POST /KODE/gjeng` gir 403 uten vertnøkkel,
  200 før start, 409 etter start, og 409 for en runde som er avsluttet uten å være startet. Testen for ugyldig
  kode, bremsen og nødbryteren får med `/KODE/gjeng`. `TOPP` i feltsjekken får `gjeng`.
- `tests/gjeng.test.mjs`: radene i tabellen over, og mellomrom rundt navnet.

**Testing i nettleseren**, lokalt med `tools/lokal-api.mjs` og `tools/lokal-side.py`, og på nett etter
publisering: start en runde med «Knowit Trondheim», rett navnet på storskjermen, bli med fra to mobiler, sjekk
tekstene under runden og etter avslutningen, og at navnet ikke kan endres etter start. Lokalt også med navnet
`<b>x</b>'s`, som skal vises som tekst. Tittelen på bildet sjekkes ved å overstyre
`CanvasRenderingContext2D.prototype.fillText` i konsollen så tekstene samles opp, og nedlastingen stoppes ved å
overstyre `HTMLAnchorElement.prototype.click`.

## Acceptance Criteria

- [ ] API-testene for `gjeng` og den nye ruten er grønne, og minst én av dem er sett feile uten endringen i API-et.
- [ ] `tests/gjeng.test.mjs` er grønn.
- [ ] `grep -rni kontor site/ README.md` gir ingen treff.
- [ ] En runde lokalt og en på nett med «Knowit Trondheim» viser navnet på storskjermen, mobilene og bildet, og
      «Gjengen» uten navn. `<b>x</b>'s` vises som tekst lokalt.
- [ ] CLAUDE.md og README sier at navnet på gjengen lagres.
- [ ] `tools/verifiser.sh` er grønn.

## Notes

- Utrulling i denne rekkefølgen: push til `main`, vent til Vercel har rullet ut API-et, og start så
  `gh workflow run publiser.yml --ref main`. Den gamle siden virker mot det nye API-et. Den nye siden mot det gamle
  API-et viser «Gjengen», og «Lagre navnet» gir en feil, så siden publiseres først når API-et er ute.
- Estimat: 0,5 t. Utrullingen og testrunden på nett tar i tillegg rundt et kvarter kalendertid.
