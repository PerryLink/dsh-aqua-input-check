# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verifica la integridad de campos y la aritmética de fechas del periodo de retiro en registros de insumos acuícolas frente a un paquete de reglas versionado (AQ-001…AQ-007), informando las discrepancias exactas por fila y columna para revisión humana.

![Tarjeta de herramienta dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Descripción general

`dsh-aqua-input-check` es un complemento local y de solo lectura de DeepSeek Harness (DSH) para responsables de registro e insumos en granjas acuícolas. Analiza registros JSON/YAML aplicando `rules/aqua-input-check.yaml` sobre estanque y especie, dosis y fechas de uso, periodo de retiro antes de la cosecha, certificados de cuarentena de alevines, categorías de insumos permitidas y unicidad del identificador de lote.

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Probar con la muestra incluida

En el chat de DeepSeek Harness, escribe:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

El complemento lee `samples/quickstart/input/AQ-001-unsafe.json` y devuelve los hallazgos (como `AQ-001` por estanque y especie vacíos) junto con los motivos explícitos de `skipped`.

![Ejemplo de inicio rápido de dsh-aqua-input-check](docs/assets/quickstart.png)

## Capacidades principales

- **7 reglas basadas en datos (AQ-001…AQ-007)**: Definidas de forma declarativa en `rules/aqua-input-check.yaml` para intercambiar paquetes de reglas sin modificar TypeScript.
- **Aritmética de fechas del periodo de retiro**: Valida el formato y fechas futuras de `usedAt`, y compara `harvestAt` con `usedAt + withdrawalDays` usando solo los valores registrados, sin asumir días de retiro predeterminados.
- **Severidades acotadas por evidencia**: Las reglas `derived-from-principle` se limitan a `warn` y las `institutional-configuration` a `info`.
- **Reporte explícito de `skipped`**: Las listas permitidas sin configurar (como `values` en `AQ-006`) o columnas faltantes se reportan en `skipped` con su motivo en lugar de aprobarse en silencio.

## Cómo funciona

Funciona como herramienta ESM puramente local y de solo lectura sin red ni llamadas a LLM: analiza el registro, evalúa cada regla activa fila por fila y genera un informe estructurado con `issues`, `skipped`, `warnings` y descargo de responsabilidad.

![Flujo de trabajo de dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `aqua_input_check` | R0 (Solo lectura) | Evalúa registros JSON/YAML de insumos acuícolas frente a AQ-001…AQ-007 y devuelve un informe estructurado |

Consulta [docs/configuration.md](docs/configuration.md) para la tabla completa de reglas, estándares y claves de configuración.

## Configuración

Funciona de inmediato con `rules/aqua-input-check.yaml`. Puedes sobrescribir `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000`) en `cordis.patch.yml`. Consulta todos los detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Nunca modifica archivos fuente, no escribe en disco, no realiza solicitudes de red ni invoca modelos externos.
- **Solo informe de discrepancias**: Señala inconsistencias internas para revisores humanos; no certifica inocuidad alimentaria, cumplimiento normativo ni idoneidad de medicación.
- **Trazabilidad transparente de citas**: Las reglas sin citas legales textuales se etiquetan como `derived-from-principle` (máximo `warn`).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (verificador local de solo lectura)

## Extensiones y uso avanzado

- Convierte registros Excel a JSON/YAML en el chat antes de ejecutar `aqua_input_check`.
- Configura `values` en `AQ-006` con el vocabulario aprobado de `inputType` de tu centro para activar la verificación de categorías.
- Instálalo junto con otros verificadores HSE mediante `dsh-check-pack` (`./install-pack.sh --pack hse`).

## Preguntas frecuentes

**P: ¿`AQ-004` asume días de retiro predeterminados cuando faltan campos?**
R: No. Si falta `usedAt`, `harvestAt` o `withdrawalDays` o no se puede analizar, `AQ-004` reporta `skipped` en lugar de estimar.

**P: ¿Por qué `AQ-006` se omite por defecto?**
R: No se incluye ninguna lista fija de `inputType` por organización; al configurar `values`, `AQ-006` se activa automáticamente.

**P: ¿`AQ-007` detecta identificadores de lote duplicados con distintos espacios?**
R: Sí. Los espacios en blanco se ignoran al comprobar la unicidad del identificador de lote.

## Ecosistema e interoperabilidad

- Forma parte del paquete de dominio `hse` en `dsh-check-pack`.
- Explora todos los complementos DSH de PerryLink en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).
