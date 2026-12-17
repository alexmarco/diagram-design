---
version: alpha
name: Blueprint
colors:
  sheet: "#092442"
  blue-100: "#103251"
  blue-300: "#154766"
  blue-400: "#123d5b"
  blue-600: "#146085"
  blue-800: "#77e0fa"
  navy: "#e8f5ff"
  orange-100: "#3d3429"
  orange-700: "#f4cf73"
  green-100: "#123f40"
  green-500: "#83edcd"
  green-700: "#83edcd"
  red-100: "#442639"
  red-200: "#522737"
  red-600: "#ffa398"
  red-800: "#ffa398"
  amber-50: "#243348"
  amber-100: "#413628"
  amber-700: "#80510b"
  violet-200: "#323052"
  violet-700: "#d8c1ff"
  slate-500: "#b3d3ef"
  slate-800: "#e8f5ff"
  gray-700: "#e8f5ff"
  slate-300: "#789bbd"
  yellow-100: "#394055"
  yellow-600: "#f4cf73"
  teal-100: "#123d5b"
  teal-700: "#176459"
  background: "{colors.sheet}"
  warning: "{colors.orange-700}"
components:
  subtitle:
    textColor: "{colors.blue-800}"
  code:
    backgroundColor: "{colors.background}"
  start:
    backgroundColor: "{colors.background}"
    strokeColor: "{colors.navy}"
  decision:
    strokeColor: "{colors.warning}"
    textColor: "{colors.warning}"
  frame:
    strokeColor: "{colors.warning}"
    textColor: "{colors.warning}"
  frame-divider:
    strokeColor: "{colors.warning}"
  label-background:
    backgroundColor: "{colors.background}"
    strokeColor: "{colors.background}"
  store:
    strokeColor: "{colors.blue-800}"
  step:
    backgroundColor: "{colors.accent}"
    strokeColor: "{colors.blue-800}"
  table-row:
    backgroundColor: "{colors.blue-100}"
  message-async:
    strokeColor: "{colors.blue-800}"
  message-return:
    strokeColor: "{colors.blue-800}"
---

# Blueprint

Use this profile for technical views that benefit from a dark canvas. Align connection ports and use precise orthogonal routes or straight relationships. Use cyan for the technical emphasis and amber for decisions. Check the longest text at the publication width. Embedded pictograms need a light outline or a light tile to stay visible on dark fills.

## Diagrams

```yaml
fontFamily: 3
roughness: 0
strokeWidth: 1.8
cornerRadius: 0
viewBackgroundColor: "{colors.background}"
```
