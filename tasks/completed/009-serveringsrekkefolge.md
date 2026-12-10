# Task 009: Serveringsrekkefølgen i smakerekka

## Metadata

| Field | Value |
|-------|-------|
| Status | completed |
| Created | 2026-12-10 |
| Completed | 2026-12-10 |
| Henger sammen med | [008](008-antall-per-type.md) (jevn fordeling og antall per type) |

## Kort fortalt

Rekka serveres i fire deler: først de friske i fast rekkefølge (lys og frisk, gårdsøl og saison, surøl), så IPA,
så de maltpregede og sterke fra svakest til sterkest uansett type, og mjøden til slutt. Reglene er faste og bygger
bare på typen og alkoholen. Typerekkefølgen i skjemaet og plassene i delte lenker endres ikke, og delte og lagrede
rekker beholder rekkefølgen sin. Rundt et kvarter, og Marius' gjennomgang kommer i tillegg.

```mermaid
flowchart LR
  velg["velg i utvalg.mjs<br/>det beste settet"] --> ordne["Ny rekkefølge<br/>friske, IPA, malt etter styrke, mjød"]:::endret
  ordne --> rekka["Rekka på siden"] --> runde["Smakerunden<br/>starter i samme rekkefølge"]
  data["REKKEFOLGE i juleol.py"] --> skjema["Skjemaet og lenkene"]
  data -.->|ved lik styrke| ordne
  classDef ny fill:#E1F5EE,stroke:#0F6E56,color:#085041
  classDef endret fill:#EEEDFE,stroke:#534AB7,color:#3C3489
```

## Utgangspunktet

`site/utvalg.mjs` sorterer rekka etter plassen til typen i `data.rekkefolge` (fra `REKKEFOLGE` i `juleol.py`),
og etter alkohol innenfor typen. Det gir to problemer:

- **Surøl står først.** En søt smoothie-sour med kirsebær, vanilje og kanel overdøver en forsiktig saison som
  kommer etter.
- **Styrken faller mellom typene.** Bokk kommer før juleale, belgisk og stout, så en eisbock på 19 % står midt i
  rekka. Med testdataene (`tests/fixtures/juleol-2026-11-12.json`), nettbestilling og Trondheim Torg, 8 personer,
  6, 8 og 10 øl og 1 000, 1 500, 2 000 og 3 000 kr, faller styrken med 3 prosentpoeng eller mer fra ett øl til
  neste i 17 av 22 rekker, mjøden ikke medregnet. Et eksempel er en belgisk på 15,5 % rett før en stout på 12 %.

## Description

**Rekkefølgen.** En ny eksportert funksjon i `site/utvalg.mjs` ordner rekka, og `rekkeFor` bruker den i stedet
for sorteringen på `data.rekkefolge`, også når alle plassene er låst:

1. De friske: «Lys og frisk», «Gårdsøl og saison» og «Surt og fruktig», i den rekkefølgen, og etter alkohol
   innenfor hver type.
2. Humla: «Humle og IPA», etter alkohol.
3. De maltpregede og sterke: alle andre typer (klassisk juleøl, bokk, juleale og krydret, belgisk, sterk og fyldig,
   porter og stout) etter alkohol fra svakest til sterkest, uansett type. Ved lik styrke avgjør plassen i
   `data.rekkefolge`.
4. Mjøden til slutt, etter alkohol.

Styrken stiger innenfor hver del, men kan falle der én del går over i den neste, for eksempel fra en saison på
7,5 % til en sur på 5 %. Det er bevisst: der avgjør smaken. En type som ikke er nevnt, havner blant de maltpregede,
så en ny type i `REKKEFOLGE` får en plass uten at funksjonen må endres. Låste øl ordnes på samme måte som de andre.

**Det som ikke endres.**

- `REKKEFOLGE` og `data.rekkefolge`: de bestemmer rekkefølgen på typene i skjemaet, og plassene står i delte
  lenker (`t=` og `pt=`). Skjemaet viser derfor fortsatt «Surt og fruktig» først. Kommentaren over `REKKEFOLGE`
  sier dette, i stedet for at smakerekka følger den.
- Delte lenker og lagrede rekker: `fraVarenumre` og den lagrede rekka beholder rekkefølgen de ble laget med.
  Trykker man «Regn ut på nytt» på en gammel lenke, får rekka den nye rekkefølgen.
- De alkoholfrie står i en egen liste og kommer etter rekka i smakerunden. De står for seg, og ofte er det bare
  noen få som smaker dem.
- «Bytt ut» setter det nye ølet på samme plass, uten å ordne rekka på nytt, så man ikke mister det av syne. Et
  bytte kan derfor bryte styrkerekkefølgen, slik det også kan i dag innenfor en type.
- Smakerunden starter i rekkefølgen fra siden, og verten kan fortsatt flytte øl som ikke er åpnet.
- «Fra lett til tungt» i `site/index.html` (beskrivelsen og ingressen) og øverst i CLAUDE.md stemmer fortsatt og
  blir stående. README får de fire delene i første avsnitt.

**Testene** i `tests/utvalg.test.mjs`:

- En ny test kaller funksjonen med en konstruert rekke og sjekker at surøl kommer etter lys og gårdsøl, at en
  belgisk på 15,5 % kommer etter en sterkøl på 6,5 %, at mjøden er sist, at en ukjent type havner blant de
  maltpregede, og at lik styrke ordnes etter `data.rekkefolge`. Den skal sees feile med den gamle sorteringen.
- Testen «høyst ett øl per smaksgruppe, fra lett til tungt» sjekker i dag at typene står i
  `data.rekkefolge`-rekkefølge. Den skrives om til å sjekke de fire delene på fixturen for nettbestilling og
  Trondheim Torg, 6, 8 og 10 øl, og med låste øl.

## Acceptance Criteria

- [x] Den nye testen med den konstruerte rekka er grønn, og sett feile med den gamle sorteringen.
- [x] Den omskrevne testen er grønn: på fixturen følger rekka de fire delene, og styrken stiger innenfor hver del,
      også med låste øl.
- [x] `REKKEFOLGE` er uendret, og testene for lenker og lagrede rekker er grønne uten endringer.
- [x] Kommentaren over `REKKEFOLGE` i `juleol.py`, linja om `juleol.py` og `utvalg.mjs` i CLAUDE.md og første
      avsnitt i README beskriver rekkefølgen slik den er etter endringen.
- [x] `tools/verifiser.sh` er grønn.

## Notes

- Siden publiseres med `gh workflow run publiser.yml --ref main`, eller av nattjobben kl. 04 UTC. Det gjøres når
  Marius sier ja.
- Estimat: 0,25 t.
