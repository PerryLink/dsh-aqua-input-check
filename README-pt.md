# dsh-aqua-input-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

Verifica registros de insumos de aquicultura quanto à completude de campos e aritmética de datas do período de carência segundo um pacote de regras versionado (AQ-001…AQ-007), relatando discrepâncias exatas por linha e campo para revisão humana.

![Cartão de ferramenta dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Visão geral

`dsh-aqua-input-check` é um plugin verificador local e somente leitura para DeepSeek Harness (DSH) voltado a responsáveis por registros e administradores de insumos aquícolas. Ele analisa registros JSON/YAML e avalia `rules/aqua-input-check.yaml` sobre campos de viveiro/espécie, dosagens e datas de uso, períodos de carência antes da despesca, certificados de quarentena de alevinos, categorias permitidas de insumos e unicidade de lotes.

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Executar com o exemplo incluído

Peça ao DeepSeek Harness no chat:

> Execute esta verificação no exemplo incluído e diga quantos problemas foram encontrados e seus níveis de severidade.

O plugin lê `samples/quickstart/input/AQ-001-unsafe.json` e retorna os achados correspondentes (como `AQ-001` por falta de viveiro e espécie) junto com os motivos explícitos em `skipped`.

![Exemplo de início rápido dsh-aqua-input-check](docs/assets/quickstart.png)

## Capacidades principais

- **7 regras orientadas a dados (AQ-001…AQ-007)**: definidas declarativamente em `rules/aqua-input-check.yaml` para que organizações troquem pacotes de regras sem alterar TypeScript.
- **Aritmética de datas de período de carência**: valida formato e datas futuras de `usedAt` e compara `harvestAt` com `usedAt + withdrawalDays` usando apenas valores registrados, sem assumir dias de carência padrão.
- **Severidades limitadas por evidência**: regras `derived-from-principle` têm teto `warn` e `institutional-configuration` têm teto `info`, garantidos por testes automatizados.
- **Relato explícito de `skipped`**: listas de permissão não configuradas (como `values` de `AQ-006`) ou colunas obrigatórias ausentes relatam `skipped` com motivo em vez de passar silenciosamente.

## Como funciona

Executando localmente como ESM somente leitura sem rede nem chamadas de LLM, a ferramenta analisa o registro de entrada, avalia cada regra ativa linha por linha e emite `issues`, `skipped`, `warnings` e um aviso legal obrigatório.

![Fluxo de trabalho dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Nível de risco | Finalidade |
|---|---|---|
| `aqua_input_check` | R0 (Somente leitura) | Avalia registros JSON/YAML de insumos aquícolas contra AQ-001…AQ-007 e retorna um relatório estruturado de discrepâncias |

Veja [docs/configuration.md](docs/configuration.md) para a tabela completa de regras, padrões e chaves de configuração.

## Configuração

Funciona imediatamente com `rules/aqua-input-check.yaml`. Sobrescreva `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000`) em `cordis.patch.yml`. Detalhes completos do esquema estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: nunca modifica arquivos fonte, não faz chamadas de rede e não invoca modelos externos.
- **Apenas relato de discrepâncias**: aponta inconsistências internas para revisores humanos; não certifica segurança alimentar, conformidade regulatória ou adequação medicamentosa.
- **Proveniência transparente de citações**: regras sem trechos normativos literais são rotuladas explicitamente como `derived-from-principle` (teto `warn`).

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · Verificador local somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **7,147** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-aqua-input-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Converta planilhas Excel da fazenda para JSON/YAML no chat antes de executar `aqua_input_check`.
- Preencha `values` de `AQ-006` com o vocabulário aprovado de `inputType` da sua unidade para ativar verificações de categoria.
- Instale junto com outros verificadores HSE via [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) (`./install-pack.sh --pack hse`).

## Perguntas frequentes

**P: O `AQ-004` assume dias de carência padrão quando os campos estão em branco?**
R: Não. Se `usedAt`, `harvestAt` ou `withdrawalDays` estiver ausente ou ilegível, `AQ-004` informa `skipped` em vez de estimar.

**P: Por que o `AQ-006` é ignorado por padrão?**
R: Nenhuma lista de `inputType` específica de unidade é embutida; ao configurar `values`, `AQ-006` é ativado automaticamente.

**P: O `AQ-007` sinaliza IDs de lote duplicados com espaços diferentes?**
R: Sim. Espaços em branco são ignorados ao verificar a unicidade do ID de lote.

## Ecossistema e interoperabilidade

- Parte do pacote de domínio `hse` em [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack).
- Explore todos os 99 plugins PerryLink DSH em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

`pnpm run check` executa `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
