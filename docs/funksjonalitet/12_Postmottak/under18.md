# Håndtere søkere under 18 år

Postmottak-implementasjon av søkere under 18 år.

Før vi oppretter sak i Kelvin, må det finnes samtykke fra foresatte. Vi stopper derfor opp søknader fra barn (definert her som person under 18 år).

Antakelser:

 - Det er sperret for digitale søknader for barn. Dette er begrunnet i at vi gjør registeroppslag uten samtykke. Dette er en antakelse i koden i postmottak. *Digitale søknader fra barn som rutes til Kelvin, går ikke gjennom Under 18-flyten*.

Relevante lenker:

 - [Beslutningslogg på Confluence](https://confluence.adeo.no/spaces/PAAP/pages/566081367/Avklaringer+og+beslutninger) (231 og 232)
 - [Mural-skisser](https://app.mural.co/t/navdesign3580/m/navdesign3580/1786084434143/a6a42df894c66558e8688be6f0de1635d7f46b59)
 - Noe forretningsanalyse på [Confluence her](https://confluence.adeo.no/spaces/PAAP/pages/772223163/%C2%A7+11-4+Alder+%E2%80%93+bruker+over+67+eller+under+18).


## Oppsummert oppførsel

Når Under 18-funksjonen er slått på og saksbehandler bekrefter tema AAP for en papirsøknad (brevkode `NAV 11-13.05`) fra et barn uten Kelvin-sak, journalføres søknaden automatisk på generell sak. Deretter opprettes en Under 18-behandling hvis det ikke allerede finnes en åpen behandling.

Dette er en behandling som holdes åpen inntil saksbehandler har svart at det foreligger samtykke fra begge foreldre (de gjør resten av arbeidet utenfor Kelvin: kontakte foresatte, og laste opp samtykke). Om barnet er under 17 år og 9 måneder, så vil behandlingen foreslå at saken henlegges. Det betyr i dette tilfellet at behandlingen avsluttes uten å opprette Kelvin-sak.

Postmottak bruker fødselsdatoen fra PDL til å avgjøre hvilken avklaring saksbehandler skal gjøre. Ved manglende samtykke settes behandlingen på vent med frist på 18-årsdagen. Hvis søkeren fyller 18 år mens behandlingen er åpen, avklarer saksbehandler om søkeren vil fortsette. Svarer søkeren ja, går søknadene videre uten samtykke.

Nye papirsøknader på samme person journalføres på generell sak og legges til den åpne Under 18-behandlingen så lenge søkeren ikke har en Kelvin-sak. Hvis søknadene går videre, knyttes de til samme Kelvin-sak og får hver sin digitaliseringsbehandling.

En ny AAP-journalpost som registreres på søkeren etter at behandlingen ble satt på samtykkevent, kan ta den av vent. Det gjelder også journalposter uten søknadsbrevkode, men de legges ikke til som søknader.

```mermaid
---
title: Under18-flyt
---
flowchart LR
    start((Start)) --> 
    AvklarUnder18Steg -->
AvklarUnder18SamtykkeSteg -->
OpprettUnder18SakSteg -->
OpprettUnder18DokumentbehandlingerSteg -->
avslutt(((Avslutt)))

```

## Sekvensdiagram

Diagrammet viser behandling før søkeren fyller 18 år.

```mermaid
sequenceDiagram
    actor Barn as Bruker (barn)
    participant Postmottak
    participant Gosys
    actor Foresatte
    participant Kelvin

    Barn->>Postmottak: Søker på papir (kommer inn via scanning)
    activate Postmottak
    Postmottak->>Postmottak: Saksbehandler plukker oppgaven,<br />viser info om at bruker er under 18 år
    Postmottak->>Postmottak: Journalfører søknaden på generell sak

    break Under 17 år og 9 md.
        Note over Postmottak: Saksbehandler bekrefter henleggelse
    end
    opt Fra 17 år og 9 md.
        Postmottak->>Gosys: Utfører arbeid i Gosys (printe forside, etc)
    end
    deactivate Postmottak

    activate Gosys
    Gosys->>Gosys: Lager utgående post, forside og legger ved samtykkeskjema
    Gosys->>Foresatte: Sender brev med søknad + samtykkeskjema i post
    deactivate Gosys

    Foresatte->>Foresatte: Mottar brev fra Nav med søknad og samtykkeskjema
    Foresatte->>Postmottak: Signerer samtykke og sender søknad + samtykke<br />tilbake til Nav (i post, kommer inn via scanning)

    activate Postmottak
    Postmottak->>Postmottak: Plukker oppgaven og ber saksbehandler sjekke samtykke

    alt Ikke godkjent
        Note over Postmottak: Setter behandlingen på samtykkevent
    else Godkjent
        Postmottak->>Kelvin: Finner eller oppretter sak
        Postmottak->>Postmottak: Knytter søknadene til saken og oppretter digitaliseringsbehandlinger
        Postmottak->>Kelvin: Overleverer hver søknad etter digitalisering
    end
    deactivate Postmottak

    Note over Kelvin: Behandlingen kan starte i Kelvin
```
