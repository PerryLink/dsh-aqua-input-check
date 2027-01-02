# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verifica a completude de campos e a aritmética de datas do período de carência em registros de insumos aquícolas com base em um pacote de regras versionado (AQ-001…AQ-007), reportando exatamente a linha e a coluna de cada discrepância para revisão humana.

![Cartão de ferramenta dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Visão geral

`dsh-aqua-input-check` é um plugin local e somente leitura do DeepSeek Harness (DSH) para responsáveis por registros e insumos de aquicultura. Ele analisa registros JSON/YAML aplicando `rules/aqua-input-check.yaml` sobre tanque e espécie, dosagens e datas de uso, período de carência antes da despesca, certificados de quarentena de alevinos, categorias permitidas de insumos e unicidade do código de lote.

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Executar com a amostra incluída

No chat do DeepSeek Harness, envie:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

O plugin lê `samples/quickstart/input/AQ-001-unsafe.json` e retorna os achados (como `AQ-001` para tanque e espécie ausentes) junto com os motivos explícitos em `skipped`.

![Exemplo de início rápido dsh-aqua-input-check](docs/assets/quickstart.png)

## Principais recursos

- **7 regras orientadas a dados (AQ-001…AQ-007)**: Definidas de forma declarativa em `rules/aqua-input-check.yaml`, permitindo trocar o pacote de regras sem alterar TypeScript.
- **Aritmética de datas de carência**: Valida o formato e datas futuras de `usedAt`, e compara `harvestAt` com `usedAt + withdrawalDays` usando somente os valores registrados, sem presumir dias padrão de carência.
- **Severidades limitadas por evidência**: Regras `derived-from-principle` têm teto `warn` e `institutional-configuration` têm teto `info`.
- **Relatório explícito de `skipped`**: Listas permitidas não configuradas (como `values` em `AQ-006`) ou colunas ausentes entram em `skipped` com motivo claro em vez de passarem silenciosamente.

## Como funciona

Executado localmente em ESM somente leitura sem rede ou chamadas a LLM, o plugin lê o registro, avalia cada regra ativa linha por linha e produz um relatório estruturado com `issues`, `skipped`, `warnings` e aviso legal obrigatório.

![Fluxo de trabalho dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `aqua_input_check` | R0 (Somente leitura) | Avalia registros JSON/YAML de insumos aquícolas frente a AQ-001…AQ-007 e retorna um relatório estruturado |

Consulte [docs/configuration.md](docs/configuration.md) para a tabela completa de regras, padrões e chaves de configuração.

## Configuração

Funciona imediatamente com `rules/aqua-input-check.yaml`. Sobrescreva `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000`) em `cordis.patch.yml`. Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Nunca altera arquivos de origem, não grava em disco, não faz chamadas de rede nem invoca modelos externos.
- **Apenas relatório de discrepâncias**: Sinaliza inconsistências internas do registro para revisores humanos; não certifica segurança alimentar, conformidade regulatória ou adequação medicamentosa.
- **Rastreabilidade transparente de citações**: Regras sem trechos normativos literais são rotuladas como `derived-from-principle` (teto `warn`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (verificador local somente leitura)

## Extensões e uso avançado

- Converta planilhas Excel para JSON/YAML no chat antes de executar `aqua_input_check`.
- Preencha `values` em `AQ-006` com a lista aprovada de `inputType` da sua unidade para ativar a validação de categorias.
- Instale em conjunto com outros verificadores HSE via `dsh-check-pack` (`./install-pack.sh --pack hse`).

## FAQ

**P: `AQ-004` assume dias padrão de carência quando campos estão em branco?**
R: Não. Se `usedAt`, `harvestAt` ou `withdrawalDays` estiver ausente ou inválido, `AQ-004` registra `skipped` sem fazer estimativas.

**P: Por que `AQ-006` é ignorado por padrão?**
R: Nenhuma lista de `inputType` específica de organização vem pré-carregada; ao configurar `values`, `AQ-006` é ativado automaticamente.

**P: `AQ-007` sinaliza lotes duplicados com espaços diferentes?**
R: Sim. Espaços em branco são ignorados ao verificar a unicidade do código de lote.

## Ecossistema e interoperabilidade

- Integra o pacote de domínio `hse` em `dsh-check-pack`.
- Veja todos os plugins DSH da PerryLink em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).
