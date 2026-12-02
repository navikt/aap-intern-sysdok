# Håndtere søkere under 18 år

Postmottak-implementasjon av søkere under 18 år.

Før vi oppretter sak i Kelvin, må det finnes samtykke fra foresatte. Vi stopper derfor opp søknader fra barn (definert her som person under 18 år).

Antakelser:

 - Det er sperret for digitale søknader for barn. Dette er begrunnet i at vi gjør registeroppslag uten samtykke. Dette er en antakelse i koden i postmottak. *Digitale søknader fra barn vil gå rett til Kelvin*.

Relevante lenker:

 - [Beslutningslogg på Confluence](https://confluence.adeo.no/spaces/PAAP/pages/566081367/Avklaringer+og+beslutninger) (231 og 232)
 - [Mural-skisser](https://app.mural.co/t/navdesign3580/m/navdesign3580/1786084434143/a6a42df894c66558e8688be6f0de1635d7f46b59)
 - Noe forretningsanalyse på [Confluence her](https://confluence.adeo.no/spaces/PAAP/pages/772223163/%C2%A7+11-4+Alder+%E2%80%93+bruker+over+67+eller+under+18).


## Oppsummert oppførsel

Om en papirsøknad (brevkode `NAV 11-13.05`) kommer på et barn (som ikke har Kelvin-sak fra før) og saksbehandler velger tema AAP i Avklar Tema-steget, vil journalføringsflyten automatisk journalføre på generell sak. Deretter vil det opprettes en "Under 18"-behandling, som er en egen behandlingstype.

Dette er en behandling som holdes åpen inntil saksbehandler har svart at det foreligger samtykke fra begge foreldre (de gjør resten av arbeidet utenfor Kelvin: kontakte foresatte, og laste opp samtykke). Om barnet er under 17 år og 9 måneder, så vil behandlingen foreslå at saken henlegges. Det betyr i dette tilfellet at behandlingen avsluttes uten å opprette Kelvin-sak.

Alle nye papirsøknader på samme person vil bli journalført på generell sak inntil under 18-behandlingen fullføres. Når behandlingen er ferdig, knyttes de til Kelvin-saken og det opprettes digitaliseringsbehandlinger.

Nye journalposter på samme person vil ta behandlingen av vent.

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
    Postmottak->>Postmottak: Journalfører søknaden på "generelt"

    alt Over 17 år og 9 md.
        Postmottak->>Gosys: Utfører arbeid i Gosys (printe forside, etc)
    else Under 17 år og 9 md.
        Postmottak->>Barn: Går i dialog med bruker om å "henlegge"
        alt Bruker svarer ja
            Note over Postmottak: Henlegger - saken stopper her
        else Bruker svarer nei
            Postmottak->>Gosys: Oppretter Gosys-oppgave??
        end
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
        Postmottak->>Gosys: Utfører arbeid i Gosys på nytt
    else Godkjent
        Postmottak->>Postmottak: Journalfører og oppretter ny sak i Kelvin
        Postmottak->>Postmottak: Digitaliserer søknaden
        Postmottak->>Kelvin: Overleverer søknad
    end
    deactivate Postmottak

    Note over Kelvin: Behandlingen kan starte i Kelvin
```
