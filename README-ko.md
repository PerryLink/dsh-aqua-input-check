# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

수산 양식 투입품 기록의 필드 완결성과 휴약기간 날짜 계산을 버전 관리된 규칙 팩(AQ-001…AQ-007)으로 행 단위 점검하여, 어느 행·어느 열에 어떤 차이가 있는지 검토용 목록으로 출력합니다.

![dsh-aqua-input-check 도구 카드](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## 개요

`dsh-aqua-input-check`는 수산 양식장 기록 담당자와 투입품 관리자를 위한 DeepSeek Harness(DSH) 로컬 읽기 전용 점검 플러그인입니다. JSON/YAML 형식의 양식 투입품 기록표를 읽어 기본 포함된 `rules/aqua-input-check.yaml` 기준으로 양식장·품종, 투입량·사용일, 휴약기간 및 출하 간격, 종묘 검역증 번호, 허용 투입품 유형, 배치 번호 고유성을 검증합니다.

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. 기본 샘플로 실행

DeepSeek Harness 대화창에 다음을 입력합니다:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

플러그인은 기본 샘플 `samples/quickstart/input/AQ-001-unsafe.json`을 읽어 탐지된 항목(예: `AQ-001` 양식장 번호 및 품종 누락)과 미실행 규칙의 `skipped` 사유를 반환합니다.

![dsh-aqua-input-check 빠른 시작 예시](docs/assets/quickstart.png)

## 핵심 기능

- **7개 데이터 기반 규칙(AQ-001…AQ-007)**: `rules/aqua-input-check.yaml`에 선언되어 있어 코드를 수정하지 않고도 기관별 규칙 팩으로 교체할 수 있습니다.
- **휴약기간 날짜 산술 검증**: `usedAt` 형식 및 미래 날짜 여부를 확인하고, 기록에 기재된 `usedAt`·`harvestAt`·`withdrawalDays` 값만으로 출하 간격을 대조합니다(기본 휴약일수를 가정하지 않음).
- **근거 기반 심각도 상한**: 원칙 파생(`derived-from-principle`)은 `warn` 상한, 기관 설정(`institutional-configuration`)은 `info` 상한으로 제한됩니다.
- **명시적 `skipped` 보고**: 필수 열이 없거나 허용 목록(`AQ-006`의 `values`)이 비어 있으면 조용히 통과시키지 않고 사유와 함께 `skipped`로 보고합니다.

## 작동 방식

네트워크 요청이나 외부 모델 호출 없이 순수 ESM 로컬 읽기 전용 도구로 동작합니다. 입력 기록을 파싱해 행 단위로 규칙과 날짜 계산을 수행한 뒤 `issues`, `skipped`, `warnings` 및 면책 조항이 포함된 구조화 보고서를 반환합니다.

![dsh-aqua-input-check 워크플로 다이어그램](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## 명령, 도구 및 UI

| 도구 이름 | 위험 등급 | 역할 |
|---|---|---|
| `aqua_input_check` | R0(읽기 전용) | 수산 양식 투입품 JSON/YAML 기록에 대해 AQ-001…AQ-007을 실행하고 구조화 차이 보고서 반환 |

7개 규칙 상세, 근거 기준 및 파라미터 설정은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

기본 포함된 `rules/aqua-input-check.yaml`로 바로 실행됩니다. 필요 시 `cordis.patch.yml`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000`)를 재정의할 수 있습니다. 전체 설정은 [docs/configuration.md](docs/configuration.md)에 정리되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 및 오프라인**: 지정된 JSON/YAML 파일만 읽으며 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **기록 정합성 점검 전용**: 파일 내부의 필드 및 날짜 차이만 나열하며, 양식 규정 준수, 수산물 식용 안전성, 투약 적정성이나 행정 처분을 판정하지 않습니다.
- **투명한 인용 등급**: 원문 발췌가 없는 규칙은 `derived-from-principle`(최대 `warn`)로 명시됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (오프라인 읽기 전용)

## 확장 및 고급 사용법

- 원본 대장이 Excel인 경우 대화에서 JSON/YAML로 먼저 변환한 뒤 `aqua_input_check`를 실행하세요.
- `AQ-006`의 `values`에 기관 허용 `inputType` 목록을 설정하면 투입품 유형 검증이 활성화됩니다.
- HSE 안전·비상 점검 도구를 일괄 설치하려면 `dsh-check-pack`의 `./install-pack.sh --pack hse`를 사용할 수 있습니다.

## FAQ

**Q: 휴약기간 기록에 출하일이나 휴약일수가 비어 있으면 자동으로 추정하나요?**
A: 아니요. `AQ-004`는 기본 휴약일수를 가정하지 않으며 `usedAt`, `harvestAt`, `withdrawalDays`가 모두 유효하지 않으면 `skipped`로 기록합니다.

**Q: `AQ-006`이 기본적으로 이상을 보고하지 않는 이유는 무엇인가요?**
A: 출하 기본 규칙에는 기관별 투입품 유형 목록(`values`)이 비어 있으므로, 값을 설정하기 전까지 `AQ-006`은 스스로 `skipped`를 보고합니다.

**Q: 공백 문자만 다른 중복 배치 번호도 `AQ-007`에 걸리나요?**
A: 네. `AQ-007`은 공백 문자를 무시하고 배치 번호의 고유성을 검사합니다.

## 생태계 및 상호운용성

- `dsh-check-pack`의 `hse`(안전 및 비상) 도메인 팩 구성원입니다.
- 전체 PerryLink 플러그인 목록은 [docs/family.md](docs/family.md)에서 확인할 수 있습니다.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

`pnpm run check`는 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`을 순서대로 실행합니다.

본 저장소는 [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
