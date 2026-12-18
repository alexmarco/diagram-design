---
version: alpha
name: Infographic
colors:
  canvas: "#fffaf0"
  blue-100: "#e6effb"
  blue-300: "#d6e5f7"
  blue-400: "#c5f2e4"
  blue-600: "#00605b"
  blue-800: "#102d39"
  navy: "#102d39"
  orange-100: "#f7efd9"
  orange-700: "#73320d"
  green-100: "#d6f5ba"
  green-700: "#075f40"
  red-100: "#ffeded"
  red-200: "#ffd9d9"
  red-600: "#971c3d"
  red-800: "#971c3d"
  amber-50: "#fff5e0"
  amber-100: "#ffd489"
  amber-700: "#73320d"
  violet-200: "#f2e6f9"
  violet-700: "#65399a"
  slate-500: "#3e5261"
  slate-800: "#102d39"
  gray-700: "#102d39"
  slate-300: "#8fb8b4"
  yellow-100: "#f7efd9"
  yellow-600: "#8a5307"
  teal-100: "#c5f2e4"
  teal-700: "#00605b"
  background: "{colors.canvas}"
components:
  secondary:
    strokeColor: "{colors.teal-700}"
  tertiary:
    backgroundColor: "{colors.background}"
  decision:
    textColor: "{colors.warning}"
  subtitle:
    textColor: "{colors.teal-700}"
  zone:
    backgroundColor: "{colors.blue-100}"
    strokeStyle: solid
  message-async:
    strokeColor: "{colors.teal-700}"
---

# Infographic

Use this profile for explanatory diagrams and presentations. Lead with a strong headline. Use phase numbers when they help the reader follow an ordered process. Select existing Lucide icons for generic components and keep their line weight and size consistent. An optional header emblem can introduce the subject. Keep fills for the phases distinct from the cards and draw decision branches with clear labels.

## Diagrams

```yaml
fontFamily: 6
strokeWidth: 2.5
cornerRadius: 23
viewBackgroundColor: "{colors.background}"
```
