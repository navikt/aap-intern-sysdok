# Vedtakslengde

Vedtakslengden er sluttdatoen for et AAP-vedtak i Kelvin. Kelvin vurderer og utbetaler AAP bare fram til sluttdatoen, også når personen har rett lenger. Når sluttdatoen nærmer seg, må vedtaket forlenges.

Siden beskriver koden i [aap-behandlingsflyt](https://github.com/navikt/aap-behandlingsflyt) per november 2026.

## Tre regler som alltid gjelder

1. **Ett år er 261 hverdager**, startdatoen medregnet. Det tredje året er 262 hverdager. Helligdager teller som hverdager. Starter vedtaket mandag 29. desember 2025, slutter første år 28. desember 2026 og andre år 28. desember 2027.
2. **Bistandsbehov (§ 11-6) gir høyst ett år om gangen. Unntaksrettighetene gir sluttdato når unntaket slutter.** Unntaksrettighetene er sykepengeerstatning (§ 11-13), student (§ 11-14), overgang til arbeid (§ 11-17) og overgang til uføretrygd (§ 11-18).
3. **Sluttdatoen blir aldri tidligere** enn en sluttdato som allerede er vedtatt, fordi perioder kan være utbetalt.

## Førstegangsbehandling

Kelvin regner ut sluttdatoen selv i steget `FASTSETT_VEDTAKSLENGDE`. Sluttdatoen blir den seneste av disse datoene:

- slutten på bistandsbehovet, men høyst ett år fra virkningstidspunktet
- slutten på siste unntaksrettighet

Eksempler med start 29. desember 2025:

- Personen har bistandsbehov hele tiden. Sluttdatoen blir 28. desember 2026.
- Personen har bistandsbehov i åtte måneder og deretter overgang til arbeid fra 31. august 2026 til 28. februar 2027. Sluttdatoen blir 28. februar 2027, da overgangen til arbeid slutter.

## Revurdering

I en revurdering kan bare en unntaksrettighet flytte sluttdatoen automatisk. Varer unntaket lenger enn den vedtatte sluttdatoen, blir slutten på unntaket ny sluttdato. Bistandsbehov flytter aldri sluttdatoen i en revurdering. Det skjer bare ved [forlengelse](#forlengelse).

Saksbehandler i Nay får oppgaven «Avklar vedtakslengde» i revurderingen når:

- personen går fra en unntaksrettighet til bistandsbehov, fordi bistandsbehovet ellers ikke ville flyttet sluttdatoen
- det er 28 dager eller færre igjen av vedtaket, og retten varer lenger enn vedtaket
- revurderingen har vurderingsbehovet `VEDTAKSLENGDE_MANUELT`, også når behovet er lagt til i en revurdering som allerede var åpen

## Forlengelse

Hver dag finner Kelvin vedtak som har 28 dager eller færre igjen. Den daglige jobben, jobben per sak og oppgaven til saksbehandler i revurdering bruker samme grense: sluttdatoen er senest 28 dager fram i tid. For hver sak ser Kelvin på bistandsbehovet etter sluttdatoen og velger automatisk forlengelse, manuell forlengelse eller ingen forlengelse:

```mermaid
flowchart TD
    A[28 dager eller færre igjen av vedtaket] --> B{Bistandsbehov etter sluttdatoen?}
    B -- Nei --> X[Ingen forlengelse]
    B -- "Ja, men med opphold eller senere start" --> M[Manuell forlengelse]
    B -- "Ja, sammenhengende" --> C{Varer det mer enn ett år til?}
    C -- Ja --> A1[Automatisk: ett år til]
    C -- Nei --> D{Stopper bistandsbehovet av en støttet grunn?}
    D -- Ja --> A2[Automatisk: til bistandsbehovet slutter]
    D -- "Nei, eller grunnen mangler" --> M
    D -.- G[["Støttede grunner<br/>Prod: fyller 67 år<br/>Dev: fyller 67 år og fem andre,<br/>se tabellen under"]]
```

Grunnen til at bistandsbehovet stopper, er avslagsårsaken på den første dagen uten bistandsbehov. Har dagen flere avslagsårsaker, må alle være støttet.

| Grunn (avslagsårsak) | Prod | Dev |
|---|---|---|
| Fyller 67 år (`BRUKER_OVER_67`) | Ja | Ja |
| Ikke medlem (`IKKE_MEDLEM`) | Nei | Ja |
| Ordinær kvote brukt opp (`ORDINÆRKVOTE_BRUKT_OPP`) | Nei | Ja |
| Brudd på oppholdskravet (`BRUDD_PÅ_OPPHOLDSKRAV_STANS`) | Nei | Ja |
| Straffegjennomføring (`IKKE_RETT_UNDER_STRAFFEGJENNOMFØRING`) | Nei | Ja |
| Annen full ytelse (`ANNEN_FULL_YTELSE`) | Nei | Ja |

### Automatisk forlengelse

Eksempel: Vedtaket slutter 28. desember 2026, og personen har fortsatt bistandsbehov. Den daglige jobben plukker opp saken 30. november 2026, 28 dager før sluttdatoen, og forlenger vedtaket til 28. desember 2027.

Forlengelsen er en egen behandling med vurderingsbehovet `UTVID_VEDTAKSLENGDE`, og ingen saksbehandler er involvert. Den er en fasttrack-behandling, som meldekort og G-regulering. Kelvin kjører den atomært fram til vedtaket er fattet, uten å vente på andre behandlinger. Iverksetting og brev skjer etterpå i en egen jobb med lav prioritet.

Har saken en åpen revurdering, venter ikke forlengelsen på den:

1. Kelvin oppretter forlengelsen ut fra det siste vedtaket og legger den foran den åpne revurderingen. Den åpne revurderingen bygger nå på forlengelsen.
2. Forlengelsen kjøres til vedtaket er fattet. Trinn 3 starter da, uten å vente på iverksetting og brev.
3. Kelvin fletter den nye sluttdatoen inn i den åpne revurderingen (`VedtakslengdeInformasjonskrav`). Har revurderingen kommet forbi `FASTSETT_VEDTAKSLENGDE`, blir den ført tilbake dit og kjører videre med den nye sluttdatoen.

### Manuell forlengelse

Kelvin oppretter en revurdering med vurderingsbehovet `VEDTAKSLENGDE_MANUELT`, og Nay får oppgaven «Avklar vedtakslengde». Har saken allerede en åpen revurdering, oppretter ikke Kelvin en ny. Vurderingsbehovet blir i stedet lagt til i den åpne revurderingen. Se [Når saksbehandler setter sluttdatoen](#når-saksbehandler-setter-sluttdatoen).

### Jobbene

To jobber i Motor står for forlengelsen:

| Jobb (type) | Når den kjører | Hva den gjør |
|---|---|---|
| `OpprettJobbUtvidVedtakslengdeJobbUtfører` (`batch.OpprettJobbUtvidVedtakslengde`) | Hver dag kl. 05.00 | Finner vedtak med 28 dager eller færre igjen og lager én jobb per sak som skal forlenges |
| `OpprettBehandlingUtvidVedtakslengdeJobbUtfører` (`batch.UtvidVedtakslengdeJobbUtfører`) | Når Motor plukker den opp, rett etter den daglige jobben (lav prioritet) | Vurderer saken på nytt og oppretter behandlingen |

Den daglige jobben tar bare med saker der rettighetsperioden ikke har noen sluttdato. Den hopper over saker som allerede har en åpen forlengelse, eller en forlengelsesjobb som venter.

## Når saksbehandler setter sluttdatoen

Saksbehandler i Nay får oppgaven «Avklar vedtakslengde» i en [revurdering](#revurdering) eller ved [manuell forlengelse](#manuell-forlengelse). Disse reglene gjelder:

- Saksbehandler kan sette en senere sluttdato enn den Kelvin har regnet ut, men aldri en tidligere.
- Saksbehandler kan også godta Kelvins sluttdato uten å endre den.
- Den manuelle sluttdatoen gjelder framfor den automatiske.
- Beslutter må godkjenne vurderingen (totrinnskontroll).

Har behandlingen vurderingsbehovet `VEDTAKSLENGDE_MANUELT`, må Nay også foreslå vedtaket etter å ha vurdert vedtakslengden. Deretter fatter beslutter vedtaket.

## Kode

- [VedtakslengdeService.kt](https://github.com/navikt/aap-behandlingsflyt/blob/main/behandlingsflyt/src/main/kotlin/no/nav/aap/behandlingsflyt/behandling/vedtakslengde/VedtakslengdeService.kt): alle regler for sluttdato og forlengelse
- [VedtakslengdeSteg.kt](https://github.com/navikt/aap-behandlingsflyt/blob/main/behandlingsflyt/src/main/kotlin/no/nav/aap/behandlingsflyt/forretningsflyt/steg/VedtakslengdeSteg.kt): steget `FASTSETT_VEDTAKSLENGDE` og når saksbehandler får oppgaven
- [OpprettJobbUtvidVedtakslengdeJobbUtfører.kt](https://github.com/navikt/aap-behandlingsflyt/blob/main/behandlingsflyt/src/main/kotlin/no/nav/aap/behandlingsflyt/prosessering/OpprettJobbUtvidVedtakslengdeJobbUtfører.kt): den daglige jobben
- [AvklarVedtakslengdeLøser.kt](https://github.com/navikt/aap-behandlingsflyt/blob/main/behandlingsflyt/src/main/kotlin/no/nav/aap/behandlingsflyt/behandling/avklaringsbehov/løser/AvklarVedtakslengdeLøser.kt): reglene for manuell sluttdato
