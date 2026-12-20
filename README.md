# VExp Diagram

A live preview for **VExp** (vector expression) files in VS Code. Write points, lines, curves and shapes as named vector expressions, and see them drawn to scale in a panel beside your editor. When the drawing is done, export it as an SVG.

```vexp
w = 10cm
h = 6cm

point A = (0, 0)
point B = (w, 0)
point C = (w, h)

line base = A, B
line side = B, C
line diag = A, C
point mid = (A + C) / 2
```

---

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Using the preview](#using-the-preview)
- [The VExp language](#the-vexp-language)
- [Exporting SVG](#exporting-svg)
- [Development](#development)
- [Project structure](#project-structure)
- [Known issues](#known-issues)

---

## Features

- **Live preview.** The diagram redraws as you type or move the cursor.
- **Drawn to real size.** Lengths can be in `cm`, `mm`, `inch`, `"` or `'`, and the preview shows them at real scale.
- **Value inspector.** Put the cursor on a line to see that variable's value in cm, inches and degrees.
- **Pan and zoom** around the drawing.
- **SVG export.** Saves a black-stroke SVG, cropped to the drawing, next to your `.vexp` file.

## Getting started

1. Install the extension (see [Development](#development) to build it from source).
2. For syntax highlighting, also install the companion **VectorExpression** (`vexp`) extension. It registers the `.vexp` file type.
3. Create a file ending in `.vexp` and add a few definitions (see the example above).
4. Click the **VExp icon** in the status bar (bottom right). The preview opens in the second editor column.
5. Click into your `.vexp` file. The diagram appears and updates as you edit.

## Using the preview

| Action | How |
| --- | --- |
| Pan | Drag in the preview |
| Zoom | Scroll in the preview |
| Inspect a value | Put the cursor on a definition line in the editor. A table at the bottom of the preview shows its value. |
| Show or hide labels | Right-click → **Hide Names** / **Show Names** |
| Show or hide points | Right-click → **Hide Points** / **Show Points** |
| Export SVG | Right-click → **Export** → **Save SVG** |

Points and lines are labelled with their names. A name that starts with `_` or `-` is never shown, which is useful for helper points.

The preview uses a y-up coordinate system: positive `y` points up the screen.

## The VExp language

A VExp file is a list of definitions, one per line, each of the form:

```
[type] name = value[, value, ...]
```

Definitions are read top to bottom, and each one can use the names defined above it.

### Values are vectors

Every value is a 2D vector.

- A plain number is a vector with the same `x` and `y`: `5cm` means `(5cm, 5cm)`.
- Write a vector with brackets: `(3cm, 4cm)`.
- Operators work on each component separately:

| Operator | Meaning | Precedence |
| --- | --- | --- |
| `^` | power | highest |
| `*` `/` | multiply, divide | |
| `+` `-` | add, subtract | lowest |

Use brackets to group, e.g. `(A + B) / 2`. A leading `-` negates a value.

### Units and constants

| Unit | Meaning |
| --- | --- |
| `cm`, `mm` | centimetres, millimetres |
| `inch` or `"` | inches |
| `'` | feet |
| `deg` | degrees (converted to radians) |
| `rad` | radians |
| `pi`, `PI`, `π` | π, as a constant or a multiplier (`2pi`) |

A number with no unit is in points (1/72 inch; 1 cm ≈ 28.35). Angles are in radians unless you add `deg`.

### Types

| Type | Values | Drawn as |
| --- | --- | --- |
| *(none)* | 1 value | Nothing. A variable for use in later lines. |
| `point` | 1 position | A labelled dot |
| `line` | 2 positions: start, end | A labelled straight line |
| `cubic` | 4 positions: start, control 1, control 2, end | A cubic Bézier curve |
| `arc` | start, radii `(rx, ry)`, rotation, flags `(large-arc, sweep)`, end | An elliptical arc, as in SVG paths |
| `rectangle` | corner, size `(width, height)`, and optionally corner radii `(rx, ry)` | A rectangle reaching right and down from the corner |

Separate values with commas or new lines:

```vexp
cubic wave = (0, 0), (2cm, 3cm), (4cm, -3cm), (6cm, 0)
arc bend = (0, 0), (2cm, 2cm), 0, (0, 1), (4cm, 0)
rectangle frame = (0, 5cm), (8cm, 5cm), (5mm, 5mm)
```

### Functions

| Function | Returns |
| --- | --- |
| `sin(v)` `cos(v)` `tan(v)` | Trig functions, applied to each component |
| `asin(v)` `acos(v)` `atan(v)` | Inverse trig functions, applied to each component |
| `abs(v)` `sqrt(v)` | Absolute value and square root, applied to each component |
| `x(v)` `y(v)` | One component of `v`, as a scalar |
| `norm(v)` | Length of `v` |
| `unit(v)` | `v` scaled to length 1 |
| `dir(angle)` | The unit vector `(cos angle, sin angle)` |
| `argument(v)` | Angle of `v` from the x-axis |
| `rotate(v, angle)` | `v` rotated by `angle` |
| `angleBetween(a, b)` | Angle between `a` and `b` |
| `dist(a, b)` | Distance between points `a` and `b` |
| `lurp(a, b, t)` | Linear interpolation from `a` (at `t = 0`) to `b` (at `t = 1`): `a * (1 - t) + b * t`. A vector `t` interpolates x and y separately |
| `reflectx(p, c)` | `p` mirrored left to right about `c` |
| `reflecty(p, c)` | `p` mirrored top to bottom about `c` |
| `roundcm(v)` | `v` rounded to the nearest whole centimetre |
| `intersection(l1, l2)` | Where two named `line`s cross |
| `intercept(p1, d1, p2, d2)` | Where the line through `p1` in direction `d1` crosses the line through `p2` in direction `d2` |
| `length(shape)` | Length of a named line, curve, arc or rectangle |
| `pointoncurve(shape, len)` | The point at distance `len` along a named shape |

Example:

```vexp
r = 3cm
point O = (0, 0)
point P = O + r * dir(30deg)
point Q = rotate(P, 90deg)
line OP = O, P
line OQ = O, Q
theta = angleBetween(P, Q)
```

### Comments

Anything after `;`, `//` or `~~` on a line is a comment.

```vexp
w = 10cm   ; overall width
```

## Exporting SVG

Right-click the preview and choose **Export → Save SVG**. The extension:

- writes `<name>.svg` next to the open `<name>.vexp` file, **replacing any existing file of that name**
- draws every stroke in black with no fill
- crops the view box to the drawing

Export only works when the active editor holds a `.vexp` file.

## Development

```sh
cd vexp-diagram
npm install
```

Open the `vexp-diagram` folder in VS Code and press **F5** to start an Extension Development Host with the extension loaded.

| Command | What it does |
| --- | --- |
| `npm run lint` | Runs ESLint |
| `npm test` | Lints, then runs the tests in `test/` with `@vscode/test-cli` |

To build and install a package:

```sh
npx @vscode/vsce package
code --install-extension vexp-diagram-0.0.1.vsix
```

If `code` is not found, run **Shell Command: Install 'code' command in PATH** from the Command Palette, or use **Extensions → … → Install from VSIX…**.

## Project structure

```
vexp-diagram/
├── package.json             Extension manifest and status bar icon font
├── extension.js             Opens the preview panel, sends editor text to it, saves exported SVGs
├── icons/                   Icon font used for the status bar button
└── media/
    ├── webview.html         Preview page
    ├── root.js              Webview entry: parses the text, updates the diagram and value table
    ├── VExp/
    │   ├── vexp.js          VExp parser and evaluator, units, types and functions
    │   ├── operators.js     Vector maths and operators
    │   └── length.js        Shape lengths and points along shapes
    ├── SvgDiagram/
    │   ├── svg-diagram.js   <svg-diagram> element: renders each type, context menu, export
    │   ├── ViewBox.js       Pan, zoom and real-size scaling
    │   ├── dot-note.js      Labelled points and lines
    │   └── context-menu.js  Right-click menu
    └── SvgPlus/             Small DOM and SVG helper library
```

## Known issues

- **No Command Palette entry.** The preview can only be opened from the status bar icon. The `vexp-diagram.start` command is not listed under `contributes.commands`.
- **Previews whatever file is active.** The panel tries to parse any file you click into, not only `.vexp` files.
- **Updates when the selection changes.** The preview refreshes on cursor or selection changes, which includes typing, but not on changes made outside the editor.
- **Errors are not shown.** A definition that fails to parse is skipped silently, and so is anything that depends on it.
- **Export replaces files.** Saving an SVG replaces any existing file with the same name without asking.
- **Always active.** The extension activates on VS Code startup (`"activationEvents": ["*"]`).

## Release notes

### 0.0.1

First version: live preview, VExp types, units and functions, value inspector, pan and zoom, and SVG export.
