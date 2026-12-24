# dsh-aqua-input-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

Verifica los registros de insumos de acuicultura para comprobar la integridad de los campos y la aritmética de fechas del período de retiro según un paquete de reglas versionado (AQ-001…AQ-007), informando discrepancias exactas por fila y campo para revisión humana.

![Tarjeta de herramienta dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Descripción general

`dsh-aqua-input-check` es un plugin verificador local y de solo lectura para DeepSeek Harness (DSH) dirigido a encargados de registros y administradores de insumos acuícolas. Analiza registros JSON/YAML y evalúa `rules/aqua-input-check.yaml` sobre campos de estanque/especie, dosis y fechas de uso, períodos de retiro previos a la cosecha, certificados de cuarentena de alevines, categorías de insumos permitidas y unicidad de lotes.

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. Ejecutar con el ejemplo incluido

Pregunta a DeepSeek Harness en el chat:

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas se encontraron y sus niveles de severidad.

El plugin lee `samples/quickstart/input/AQ-001-unsafe.json` y devuelve los hallazgos coincidentes (como `AQ-001` por falta de estanque y especie) junto con los motivos explícitos en `skipped`.

![Ejemplo de inicio rápido dsh-aqua-input-check](docs/assets/quickstart.png)

## Capacidades principales

- **7 reglas basadas en datos (AQ-001…AQ-007)**: definidas declarativamente en `rules/aqua-input-check.yaml` para que las organizaciones cambien de paquete de reglas sin tocar TypeScript.
- **Aritmética de fechas de período de retiro**: valida el formato y fechas futuras de `usedAt`, y compara `harvestAt` frente a `usedAt + withdrawalDays` usando solo los valores registrados, sin asumir días de retiro predeterminados.
- **Severidades limitadas por evidencia**: las reglas `derived-from-principle` tienen tope `warn` y las `institutional-configuration` tienen tope `info`, verificados mediante pruebas automáticas.
- **Reporte explícito de `skipped`**: listas permitidas sin configurar (como `values` de `AQ-006`) o columnas previas faltantes se reportan en `skipped` con motivo en lugar de pasar en silencio.

## Cómo funciona

Al ejecutarse localmente como ESM de solo lectura sin llamadas de red ni LLM, la herramienta analiza el registro de entrada, evalúa cada regla activa fila por fila y emite `issues`, `skipped`, `warnings` y un descargo de responsabilidad obligatorio.

![Flujo de trabajo dsh-aqua-input-check](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Nivel de riesgo | Propósito |
|---|---|---|
| `aqua_input_check` | R0 (Solo lectura) | Evalúa registros JSON/YAML de insumos acuícolas contra AQ-001…AQ-007 y devuelve un informe estructurado de discrepancias |

Consulta [docs/configuration.md](docs/configuration.md) para ver la tabla completa de reglas, estándares y claves de configuración.

## Configuración

Funciona de inmediato con `rules/aqua-input-check.yaml`. Puedes sobrescribir `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (por defecto `120000`) en `cordis.patch.yml`. Los detalles completos del esquema están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: nunca modifica archivos fuente, no realiza llamadas de red ni invoca modelos externos.
- **Solo informe de discrepancias**: señala inconsistencias internas del registro para revisores humanos; no certifica seguridad alimentaria, cumplimiento normativo ni idoneidad de medicamentos.
- **Procedencia transparente de citas**: las reglas sin extractos textuales normativos se etiquetan explícitamente como `derived-from-principle` (tope `warn`).

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · Verificador de reglas local de solo lectura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **7,147** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-aqua-input-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Convierte registros de granja en Excel a JSON/YAML en el chat antes de ejecutar `aqua_input_check`.
- Completa `values` de `AQ-006` con el vocabulario aprobado de `inputType` de tu instalación para activar la comprobación de categorías.
- Instala junto con otros verificadores HSE mediante [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) (`./install-pack.sh --pack hse`).

## Preguntas frecuentes

**P: ¿`AQ-004` asume días de retiro predeterminados cuando faltan campos?**
R: No. Si `usedAt`, `harvestAt` o `withdrawalDays` falta o no puede analizarse, `AQ-004` informa `skipped` en lugar de adivinar.

**P: ¿Por qué `AQ-006` se omite por defecto?**
R: No se incluye ninguna lista de `inputType` específica de cada instalación; al configurar `values`, `AQ-006` se activa automáticamente.

**P: ¿`AQ-007` detecta IDs de lote duplicados con espacios distintos?**
R: Sí. Los espacios en blanco se ignoran al verificar la unicidad del ID de lote.

## Ecosistema e interoperabilidad

- Forma parte del paquete de dominio `hse` en [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack).
- Explora los 99 plugins PerryLink DSH en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

`pnpm run check` ejecuta `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
