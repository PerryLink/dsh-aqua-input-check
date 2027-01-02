# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Vérifie la complétude des champs et l'arithmétique des dates de délai d'attente dans les registres d'intrants aquacoles à l'aide d'un pack de règles versionné (AQ-001…AQ-007), en signalant chaque écart ligne par ligne et colonne par colonne pour revue humaine.

![Carte d'outil dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Présentation

`dsh-aqua-input-check` est un plugin DeepSeek Harness (DSH) local en lecture seule destiné aux gestionnaires de registres et d'intrants aquacoles. Il analyse les journaux JSON/YAML selon `rules/aqua-input-check.yaml` pour contrôler le bassin et l'espèce, les dosages et dates d'utilisation, le délai d'attente avant récolte, les certificats de quarantaine des alevins, les catégories d'intrants autorisées et l'unicité des numéros de lot.

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Tester avec l'échantillon inclus

Dans le chat DeepSeek Harness, saisissez :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Le plugin lit `samples/quickstart/input/AQ-001-unsafe.json` et renvoie les anomalies détectées (comme `AQ-001` pour bassin et espèce manquants) ainsi que les motifs explicites `skipped`.

![Exemple de démarrage rapide dsh-aqua-input-check](docs/assets/quickstart.png)

## Fonctionnalités clés

- **7 règles pilotées par les données (AQ-001…AQ-007)** : Déclarées dans `rules/aqua-input-check.yaml` afin de remplacer le jeu de règles sans toucher au code TypeScript.
- **Arithmétique des délais d'attente** : Valide le format et l'absence de dates futures pour `usedAt`, puis compare `harvestAt` à `usedAt + withdrawalDays` uniquement à partir des valeurs enregistrées, sans supposer de délai par défaut.
- **Sévérités plafonnées par preuve** : Les règles `derived-from-principle` sont plafonnées à `warn` et les règles `institutional-configuration` à `info`.
- **Signalement explicite `skipped`** : Les listes autorisées non configurées (comme `values` de `AQ-006`) ou les colonnes manquantes sont déclarées en `skipped` avec leur raison au lieu de passer silencieusement.

## Fonctionnement

Exécuté localement en ESM en lecture seule sans réseau ni appel LLM, l'outil analyse le registre, applique chaque règle active ligne par ligne et renvoie un rapport structuré contenant `issues`, `skipped`, `warnings` et une clause de non-responsabilité.

![Flux de travail dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Niveau de risque | Rôle |
|---|---|---|
| `aqua_input_check` | R0 (Lecture seule) | Évalue les journaux JSON/YAML d'intrants aquacoles selon AQ-001…AQ-007 et renvoie un rapport d'écarts structuré |

Consultez [docs/configuration.md](docs/configuration.md) pour le détail des 7 règles, des références et des paramètres.

## Configuration

Prêt à l'emploi avec `rules/aqua-input-check.yaml`. Vous pouvez surcharger `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (par défaut `120000`) dans `cordis.patch.yml`. Détails complets dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Ne modifie jamais les fichiers source, n'écrit pas sur le disque, n'effectue aucune requête réseau et n'appelle aucun modèle externe.
- **Signalement d'écarts uniquement** : Relève les incohérences internes pour revue humaine ; ne certifie pas la salubrité alimentaire, la conformité réglementaire ni la pertinence d'un traitement.
- **Traçabilité transparente des citations** : Les règles sans extrait textuel officiel sont étiquetées `derived-from-principle` (plafond `warn`).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (vérificateur local en lecture seule)

## Extensions et utilisation avancée

- Convertissez vos registres Excel en JSON/YAML dans le chat avant d'exécuter `aqua_input_check`.
- Renseignez `values` dans `AQ-006` avec la liste de `inputType` approuvée par votre site pour activer le contrôle des catégories.
- Déployez-le avec d'autres vérificateurs HSE via `dsh-check-pack` (`./install-pack.sh --pack hse`).

## FAQ

**Q : `AQ-004` suppose-t-il un délai d'attente par défaut lorsque des champs sont vides ?**
R : Non. Si `usedAt`, `harvestAt` ou `withdrawalDays` est absent ou illisible, `AQ-004` renvoie `skipped` sans estimation.

**Q : Pourquoi `AQ-006` est-il ignoré par défaut ?**
R : Aucune liste `inputType` propre à un établissement n'est codée en dur ; dès que vous configurez `values`, `AQ-006` s'active automatiquement.

**Q : `AQ-007` détecte-t-il des numéros de lot en double avec des espaces différents ?**
R : Oui. Les espaces sont ignorés lors du contrôle d'unicité du numéro de lot.

## Écosystème et interopérabilité

- Fait partie du pack de domaine `hse` dans `dsh-check-pack`.
- Parcourez l'ensemble des plugins DSH PerryLink dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

`pnpm run check` exécute `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Publié sous licence [Apache-2.0](LICENSE).
