# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Prüft Aquakultur-Betriebsmittelprotokolle anhand eines versionierten Regelpakets (AQ-001…AQ-007) auf Feldvollständigkeit und Wartezeit-Datumsarithmetik und meldet exakte Zeilen- und Spaltenabweichungen zur manuellen Prüfung.

![dsh-aqua-input-check Werkzeugkarte](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Überblick

`dsh-aqua-input-check` ist ein lokales, schreibgeschütztes DeepSeek-Harness-(DSH)-Prüf-Plugin für Dokumentations- und Betriebsmittelverantwortliche in Aquakulturbetrieben. Es liest JSON/YAML-Protokolle und prüft `rules/aqua-input-check.yaml` auf Teich- und Artenangaben, Dosierung und Anwendungsdatum, Wartezeit vor der Ernte, Besatz-Quarantänebescheinigungen, zulässige Betriebsmitteltypen sowie Eindeutigkeit der Chargennummer.

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Mit dem mitgelieferten Beispiel testen

Im DeepSeek-Harness-Chat eingeben:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Das Plugin liest `samples/quickstart/input/AQ-001-unsafe.json` und gibt Treffer (z. B. `AQ-001` für fehlenden Teich und fehlende Art) samt expliziten `skipped`-Begründungen aus.

![dsh-aqua-input-check Schnellstart-Beispiel](docs/assets/quickstart.png)

## Kernfunktionen

- **7 datengetriebene Regeln (AQ-001…AQ-007)**: Deklarativ in `rules/aqua-input-check.yaml` hinterlegt, sodass Betriebe Regelpakete ohne TypeScript-Änderungen austauschen können.
- **Wartezeit-Datumsarithmetik**: Prüft Format und Zukunftsdaten von `usedAt` und vergleicht `harvestAt` mit `usedAt + withdrawalDays` ausschließlich anhand der protokollierten Werte – ohne Standard-Wartezeiten anzunehmen.
- **Nachweisbasierte Schweregrad-Obergrenzen**: `derived-from-principle`-Regeln sind auf `warn` und `institutional-configuration`-Regeln auf `info` begrenzt.
- **Explizite `skipped`-Meldungen**: Unkonfigurierte Zulässigkeitslisten (z. B. `values` in `AQ-006`) oder fehlende Spalten werden mit Begründung unter `skipped` aufgeführt, statt still zu bestehen.

## Funktionsweise

Das Plugin läuft rein lokal als schreibgeschütztes ESM-Werkzeug ohne Netzwerk- oder LLM-Aufrufe: Es liest das Protokoll, wertet jede aktive Regel zeilenweise aus und liefert einen strukturierten Bericht mit `issues`, `skipped`, `warnings` und Haftungsausschluss.

![dsh-aqua-input-check Ablaufdiagramm](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

| Werkzeug | Risikostufe | Zweck |
|---|---|---|
| `aqua_input_check` | R0 (Schreibgeschützt) | Prüft Aquakultur-Betriebsmittelprotokolle (JSON/YAML) gegen AQ-001…AQ-007 und liefert einen strukturierten Abweichungsbericht |

Die vollständige Regeltabelle, Standards und Konfigurationsschlüssel finden sich in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Sofort einsatzbereit mit `rules/aqua-input-check.yaml`. In `cordis.patch.yml` lassen sich `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`) überschreiben. Alle Schema-Details stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützt & offline**: Verändert niemals Quelldateien, schreibt nicht auf Datenträger, stellt keine Netzwerkanfragen und ruft keine externen Modelle auf.
- **Nur Abweichungsmeldung**: Markiert interne Protokoll-Unstimmigkeiten für menschliche Prüfer; bescheinigt weder Lebensmittelsicherheit noch Rechtskonformität oder Arzneimittelangemessenheit.
- **Transparente Zitat-Herkunft**: Regeln ohne wörtlichen Gesetzestext sind klar als `derived-from-principle` (maximal `warn`) gekennzeichnet.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (lokaler schreibgeschützter Regelprüfer)

## Erweiterungen & fortgeschrittene Nutzung

- Konvertieren Sie Excel-Protokolle vor dem Aufruf von `aqua_input_check` direkt im Chat in JSON/YAML.
- Hinterlegen Sie in `AQ-006` unter `values` das betriebseigene `inputType`-Vokabular, um die Kategorieprüfung zu aktivieren.
- Installieren Sie das Plugin zusammen mit weiteren HSE-Prüfern über `dsh-check-pack` (`./install-pack.sh --pack hse`).

## FAQ

**F: Nimmt `AQ-004` Standard-Wartezeiten an, wenn Felder leer sind?**
A: Nein. Fehlt `usedAt`, `harvestAt` oder `withdrawalDays` oder ist ein Wert unlesbar, meldet `AQ-004` `skipped`, statt zu schätzen.

**F: Warum wird `AQ-006` standardmäßig übersprungen?**
A: Es ist keine betriebsspezifische `inputType`-Liste fest hinterlegt; sobald Sie `values` konfigurieren, wird `AQ-006` automatisch aktiv.

**F: Erkennt `AQ-007` doppelte Chargennummern mit unterschiedlichen Leerzeichen?**
A: Ja. Leerzeichen werden bei der Eindeutigkeitsprüfung ignoriert.

## Ökosystem & Interoperabilität

- Teil des `hse`-Domänenpakets in `dsh-check-pack`.
- Alle PerryLink-DSH-Plugins finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

`pnpm run check` führt `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).
