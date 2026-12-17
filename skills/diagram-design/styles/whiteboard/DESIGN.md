---
version: alpha
name: Whiteboard
colors:
  paper: "#fffef9"
  blue-100: "#eef3ff"
  blue-300: "#cedbfb"
  blue-400: "#e4edff"
  blue-600: "#294ba0"
  blue-800: "#24304a"
  navy: "#24304a"
  orange-100: "#fff0da"
  orange-700: "#8e481b"
  green-100: "#dcf4df"
  green-700: "#136348"
  red-100: "#fff0e8"
  red-200: "#ffe0d6"
  red-600: "#ab2f27"
  red-800: "#ab2f27"
  amber-50: "#fff9e6"
  amber-100: "#f1e6ff"
  amber-700: "#65399a"
  violet-200: "#f1e6ff"
  violet-700: "#65399a"
  slate-500: "#495569"
  slate-800: "#24304a"
  gray-700: "#24304a"
  slate-300: "#aebfdc"
  yellow-100: "#fff4ca"
  yellow-600: "#86620b"
  teal-100: "#e4edff"
  teal-700: "#294ba0"
  background: "{colors.paper}"
components:
  subtitle:
    textColor: "{colors.accent}"
  zone:
    backgroundColor: "#f3f6fe"
  label-background:
    backgroundColor: "{colors.background}"
    strokeColor: "{colors.background}"
  table-row:
    backgroundColor: "{colors.background}"
  message-async:
    strokeColor: "{colors.accent}"
---

# Whiteboard

Use this profile for teaching and walkthroughs. Use familiar shapes, short labels and brief notes next to the element they explain. Add a leader when the note needs more distance. Use hand-drawn accents for emphasis and keep routes direct. Leave generous space for the handwritten text and verify field names and branch labels at the intended reading width.

## Diagrams

```yaml
fontFamily: 5
roughness: 1
strokeWidth: 2.4
cornerRadius: 18
viewBackgroundColor: "{colors.background}"
```
