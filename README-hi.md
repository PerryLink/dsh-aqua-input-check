# dsh-aqua-input-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

संस्करणित नियम पैक (AQ-001…AQ-007) के विरुद्ध जलीय कृषि इनपुट लॉग में फ़ील्ड पूर्णता और निकासी-अवधि तिथि अंकगणित की जांच करता है, और मानव समीक्षा के लिए सटीक पंक्ति-व-फ़ील्ड विसंगतियां रिपोर्ट करता है।

![dsh-aqua-input-check टूल कार्ड](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## अवलोकन

`dsh-aqua-input-check` जलीय कृषि रिकॉर्ड रक्षकों और इनपुट प्रशासकों के लिए एक स्थानीय, रीड-ओनली DeepSeek Harness (DSH) चेकर प्लगइन है। यह JSON/YAML फार्म इनपुट लॉग पढ़ता है और तालाब/प्रजाति फ़ील्ड, खुराक और उपयोग तिथियों, कटाई से पहले निकासी अवधि, बीज संगरोध प्रमाणपत्र, अनुमत इनपुट श्रेणियों और बैच ID विशिष्टता के लिए `rules/aqua-input-check.yaml` का मूल्यांकन करता है।

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. बंडल किए गए उदाहरण के साथ चलाएं

चैट में DeepSeek Harness से पूछें:

> बंडल किए गए उदाहरण पर यह जांच चलाएं और बताएं कि कितनी समस्याएं मिलीं और उनका गंभीरता स्तर क्या है।

प्लगइन `samples/quickstart/input/AQ-001-unsafe.json` पढ़ता है और मेल खाने वाले निष्कर्ष (जैसे `AQ-001` में तालाब व प्रजाति का अभाव) तथा स्पष्ट `skipped` कारण लौटाता है।

![dsh-aqua-input-check क्विकस्टार्ट उदाहरण](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **7 डेटा-संचालित नियम (AQ-001…AQ-007)**: `rules/aqua-input-check.yaml` में घोषणात्मक रूप से परिभाषित, ताकि संगठन TypeScript बदले बिना नियम पैक बदल सकें।
- **निकासी-अवधि तिथि अंकगणित**: `usedAt` प्रारूप व भविष्य की तिथियां जांचता है, और केवल लॉग में दर्ज मानों से `harvestAt` की तुलना `usedAt + withdrawalDays` से करता है—कभी डिफ़ॉल्ट निकासी दिन नहीं मानता।
- **साक्ष्य-सीमित गंभीरता**: `derived-from-principle` नियम अधिकतम `warn` और `institutional-configuration` नियम अधिकतम `info` पर सीमित हैं, जो स्वचालित परीक्षणों से सत्यापित होते हैं।
- **स्पष्ट `skipped` रिपोर्टिंग**: अनकॉन्फ़िगर अनुमति सूचियां (जैसे `AQ-006` का `values`) या अनुपस्थित आवश्यक स्तंभ चुपचाप पास होने के बजाय कारण सहित `skipped` रिपोर्ट करते हैं।

## कार्यप्रणाली

बिना नेटवर्क या LLM कॉल के शुद्ध स्थानीय रीड-ओनली ESM के रूप में चलते हुए, टूल इनपुट लॉग पढ़ता है, प्रत्येक सक्रिय नियम को पंक्ति-दर-पंक्ति जांचता है और संरचित `issues`, `skipped`, `warnings` तथा अनिवार्य अस्वीकरण देता है।

![dsh-aqua-input-check वर्कफ़्लो](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## कमांड, टूल और UI

| टूल | जोखिम स्तर | उद्देश्य |
|---|---|---|
| `aqua_input_check` | R0 (रीड-ओनली) | AQ-001…AQ-007 के विरुद्ध जलीय कृषि इनपुट JSON/YAML लॉग का मूल्यांकन करता है और संरचित विसंगति रिपोर्ट लौटाता है |

पूर्ण नियम तालिका, मानक और कॉन्फ़िगरेशन कुंजियों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

`rules/aqua-input-check.yaml` के साथ तुरंत काम करता है। `cordis.patch.yml` में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, या `timeoutMs` (डिफ़ॉल्ट `120000`) ओवरराइड करें। पूर्ण स्कीमा विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **रीड-ओनली और ऑफ़लाइन**: कभी स्रोत फ़ाइलें नहीं बदलता, कोई नेटवर्क कॉल नहीं करता और कोई बाहरी मॉडल नहीं चलाता।
- **केवल विसंगति रिपोर्टिंग**: मानव समीक्षकों के लिए आंतरिक रिकॉर्ड असंगतियां चिह्नित करता है; यह खाद्य सुरक्षा, नियामक अनुपालन या दवा की उपयुक्तता प्रमाणित नहीं करता।
- **पारदर्शी उद्धरण स्रोत**: जिन नियमों के पास शब्दशः वैधानिक अंश नहीं हैं वे स्पष्ट रूप से `derived-from-principle` (अधिकतम `warn`) चिह्नित हैं।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node.js `>=24.9.0 <25` · ऑफ़लाइन रीड-ओनली नियम चेकर
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **7,147** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-aqua-input-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- `aqua_input_check` चलाने से पहले चैट में Excel फार्म लॉग को JSON/YAML में बदलें।
- श्रेणी जांच सक्रिय करने के लिए अपनी सुविधा की स्वीकृत `inputType` सूची से `AQ-006` के `values` भरें।
- [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) (`./install-pack.sh --pack hse`) के माध्यम से अन्य HSE चेकर्स के साथ इंस्टॉल करें।

## सामान्य प्रश्न (FAQ)

**प्र: क्या फ़ील्ड खाली होने पर `AQ-004` डिफ़ॉल्ट निकासी दिन मान लेता है?**
उ: नहीं। यदि `usedAt`, `harvestAt`, या `withdrawalDays` अनुपस्थित या अपठनीय है, तो `AQ-004` अनुमान लगाने के बजाय `skipped` रिपोर्ट करता है।

**प्र: `AQ-006` डिफ़ॉल्ट रूप से क्यों स्किप होता है?**
उ: कोई सुविधा-विशिष्ट `inputType` सूची हार्डकोड नहीं की गई है; `values` कॉन्फ़िगर करते ही `AQ-006` स्वतः सक्रिय हो जाता है।

**प्र: क्या `AQ-007` अलग-अलग स्पेस वाले डुप्लिकेट बैच ID पकड़ता है?**
उ: हां। बैच ID विशिष्टता जांचते समय व्हाइटस्पेस अनदेखा किया जाता है।

## इकोसिस्टम और अंतरसंचालनीयता

- [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) के `hse` डोमेन पैक का हिस्सा।
- सभी 99 PerryLink DSH प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

`pnpm run check` क्रमशः `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` चलाता है।

[Apache-2.0](LICENSE) के अंतर्गत लाइसेंस प्राप्त।

<!-- automd:footer -->
