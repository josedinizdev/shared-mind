# pdfxml tag reference

Every document is a tree of tags. This page lists every tag, every attribute and the rules they follow. Page options
(paper size, margins, headers, page numbers…) are passed to `pdfxml(xml, options)` and are listed at the end.

- [Concepts](#concepts)
- [Tags](#tags): [Column](#column) · [Row](#row) · [Text](#text) · [Image](#image) · [Svg](#svg) · [QRCode](#qrcode) · [BarCode](#barcode) · [Table](#table) · [Position](#position) · [Page](#page) · [Metadata](#metadata)
- [Page options](#page-options)
- [Resource policy](#resource-policy)

---

## Concepts

### Units

Lengths accept these forms:

| Written as | Meaning                                    |
| ---------- | ------------------------------------------ |
| `120`      | points (1/72 inch). A plain number is always points. |
| `3cm`      | centimetres                                |
| `5mm`      | millimetres                                |
| `1in`      | inches                                     |
| `50%`      | percentage of the parent's available width (`Width`) |

### Inheritance

`FontFamily`, `FontSize`, `AutoPageBreak` and `NoLineBreak` are inherited by every descendant. Set them once on the
root `Column`.

### Layout

`Column` stacks children vertically and `Row` places them side by side. A `Row` child without `Width` shares the
free space equally with its siblings. Images, codes and tables take the size you give them.

### Automatic page breaks

When content does not fit the page, a new page is added. Rules:

- A `Table` breaks **row by row** and repeats its `THead` on every page.
- Siblings after a table that spans pages continue right below it, on the last page.
- Any `<Page>` in the document turns automatic breaking **off** for the whole document: you place every page yourself.
- `AutoPageBreak="false"` turns it off for a subtree.

### Text attributes are never numbers

`Value`, `Source`, `Link`, `Type`, `FontFamily` and the metadata fields are always kept as text, so
`Value="0012345"` keeps its leading zeros and a 44-digit access key is not rounded.

---

## Tags

### Column

Stacks children vertically. An empty `Column` with a border draws a **separator line** (see `BorderStyle`).

| Attribute | Values | Notes |
| --- | --- | --- |
| `Width`, `Height` | length | `Height="100%"` fills the page |
| `Gap` | length | space between children |
| `Padding`, `PaddingTop/Right/Bottom/Left` | length | inner space |
| `Margin`, `MarginTop/Right/Bottom/Left` | length | outer space |
| `BackgroundColor` | colour | `#rrggbb` or a CSS colour name |
| `BorderWidth` | number | alone it draws a black border; default width is 1 |
| `BorderColor` | colour | alone it draws a 1pt border |
| `BorderStyle` | `solid` · `dashed` · `dotted` | default `solid` |
| `BorderRadius` | number | rounded corners |
| `FontFamily`, `FontSize`, `AutoPageBreak`, `NoLineBreak` | | inherited by descendants |

```xml
<Column Padding="10" Gap="4" BorderWidth="1">
  <Text>Title</Text>
  <Column BorderColor="#000000" BorderStyle="dashed" />   <!-- dashed separator -->
  <Text>Body</Text>
</Column>
```

### Row

Same attributes as `Column`, placing children side by side.

| Attribute | Values | Notes |
| --- | --- | --- |
| `JustifyContent` | `flex-start` · `center` · `flex-end` · `space-between` · `space-around` · `space-evenly` | Distributes the free width. A `Text` without `Width` keeps its natural width so it can be pushed to an end. |

```xml
<Row JustifyContent="space-between">
  <Text>Invoice 123</Text>
  <Text>**R$ 1.500,00**</Text>      <!-- stays on the right edge -->
</Row>

<Row JustifyContent="center"><QRCode Value="https://pdfxml.dev" Width="3cm" /></Row>
```

### Text

Renders text, wrapping at the available width.

Inline formatting: `***bold italic***`, `**bold**`, `*italic*`. Write `\*` for a literal asterisk.

| Attribute | Values | Notes |
| --- | --- | --- |
| `Width` | length | |
| `FontFamily` | `Helvetica` · `Times-Roman` (or `Times`) · `Courier` · `Symbol` · `ZapfDingbats` | bold/italic variants are picked automatically; they cover Latin text (no emoji, Cyrillic or CJK) |
| `FontSize` | number (pt) | inherited |
| `TextType` | `title` · `subtitle` · `caption` | Without `FontSize`: 24 / 18 / 10pt. With an **inherited** `FontSize` it scales it (×1.7 / ×1.3 / ×0.7), so titles stay proportional on small labels. An explicit `FontSize` on the same tag always wins. |
| `TextColor` | colour | |
| `HorizontalTextAlignment` | `left` · `center` · `right` · `justify` | `justify` also works with inline formatting; the last line of a paragraph is not stretched |
| `VerticalTextAlignment` | `top` · `center` · `bottom` | inside a fixed `Height` |
| `LineHeight` | number | extra space between lines (pt) |
| `CharacterSpacing` | number | |
| `NoLineBreak` | `true` · `false` | one line, truncated with an ellipsis |
| `TextDecoration` | `underline` · `line-through` · `overline` | |
| `Link` | URL | clickable area |
| `Padding*` | length | |

### Image

| Attribute | Values | Notes |
| --- | --- | --- |
| `Source` | file path · `http(s)` URL · `data:` URI | PNG and JPEG. See [Resource policy](#resource-policy). |
| `Width`, `Height` | length | without `Height`, the height equals the width |
| `ImageFit` | `stretch` (default) · `fit` · `cover` · `none` | |
| `Padding*`, `Margin*` | length | |

An image that cannot be loaded (blocked, missing, unsupported) keeps its space and draws a crossed frame instead of
failing the whole document.

### Svg

| Attribute | Values | Notes |
| --- | --- | --- |
| `Source` | file path · URL · `data:` URI | the SVG is drawn as vector |
| `Width`, `Height` | length | without `Height`, the height equals the width; the drawing keeps its proportions |
| `Padding*`, `Margin*` | length | |

### QRCode

Drawn as **vector** (sharp at any zoom, small PDFs). `QrCode` is accepted too.

| Attribute | Values | Notes |
| --- | --- | --- |
| `Value` | text | content of the code |
| `Width` (or `Height`) | length | side of the square; `%` fills the width; default 100pt |
| `ErrorCorrection` | `L` · `M` (default) · `Q` · `H` | |
| `Margin*` | length | add a quiet zone yourself if the scanner needs one |

### BarCode

Drawn as vector. The text is **not** printed under the bars: add a `Text` if you want it.

| Attribute | Values | Notes |
| --- | --- | --- |
| `Value` | text | |
| `Type` | any [bwip-js](https://github.com/metafloor/bwip-js/wiki/BWIPP-Barcode-Types) type; default `code128` | common: `code128`, `ean13`, `ean8`, `upca`, `code39`, `interleaved2of5`, `itf14`, `datamatrix`, `pdf417` |
| `Width` | length | default 200pt; `%` fills the width |
| `Height` | length | default 50pt |
| `Margin*` | length | |

A value that is invalid for the chosen `Type` (for example letters in `interleaved2of5` or `ean13`) raises an error
from the barcode engine.

### Table

```xml
<Table ColumnWidths="10%,60%,30%" BorderWidth="1">
  <THead><TRow><TCell>Code</TCell><TCell>Item</TCell><TCell>Total</TCell></TRow></THead>
  <TRow><TCell>1</TCell><TCell>Rice</TCell><TCell>R$ 10,00</TCell></TRow>
  <TFoot><TRow><TCell></TCell><TCell>Total</TCell><TCell>**R$ 10,00**</TCell></TRow></TFoot>
</Table>
```

| Tag | Role |
| --- | --- |
| `Table` | container |
| `THead` | header rows, **repeated on every page** |
| `TRow` | a row; `TRow` can also be a direct child of `Table` (body) |
| `TCell` | a cell: plain text (read as `Text`) or any tag |
| `TFoot` | footer rows, drawn after the body |

`Table` attributes: `ColumnWidths` (list separated by `,` or `;`: lengths or `%`; omitted = automatic), `BorderWidth`,
`BorderColor`, `BackgroundColor`, `Padding*`, `Margin*`. A `TCell` takes the box attributes of a `Column`
(`BackgroundColor`, `Border*`, `Padding*`) and the text attributes of a `Text` (`HorizontalTextAlignment`,
`FontSize`, `TextColor`…); the box is drawn once, by the cell, not again around its text.

### Position

Places its children at fixed coordinates relative to the parent, without affecting the flow.

| Attribute | Notes |
| --- | --- |
| `X`, `Y` | offset from the parent's top-left corner (length) |

### Page

Starts an explicit page. Using any `Page` disables automatic page breaking for the document.

```xml
<Page><Text>First page</Text></Page>
<Page><Text>Second page</Text></Page>
```

### Metadata

Sets the PDF information dictionary. It draws nothing.

`Title`, `Author`, `Subject`, `Keywords`, `Creator`, `Producer`, `CreationDate`, `ModificationDate`.

```xml
<Metadata Title="Invoice 123" Author="ACME" Keywords="invoice, 2026" />
```

---

## Page options

Second argument of `pdfxml(xml, options)` (and the JSON body of the HTTP server).

| Option | Type | Description |
| --- | --- | --- |
| `Format` | `A0`…`A6` · `LETTER` · `LEGAL` | Paper size. Default `A4`. |
| `Landscape` | boolean | Rotate the page. |
| `Width`, `Height` | length | Custom size, overrides `Format`. |
| `Height: "auto"` | | With a `Width`: the page is as tall as the content. Receipts, continuous labels. |
| `MarginOptions` | `{ Top, Right, Bottom, Left }` | Page margins (lengths). |
| `Heading` | `{ Xml, Height }` | XML drawn at the top of every page. `Height` is measured when omitted. |
| `Footer` | `{ Xml, Height }` | XML drawn at the bottom of every page. |
| `PageIndicator` | `{ Format, Position, FontSize, FontFamily }` | Page numbers on every page. `Format` uses `{page}` and `{pages}` (default `"Página {page} de {pages}"`); `Position` is `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` (default) or `bottom-right`. |
| `Resources` | [ResourcePolicy](#resource-policy) | Where images and SVGs may be loaded from. |

```ts
import pdfxml from 'pdfxml';
import { writeFileSync } from 'node:fs';

const pdf = await pdfxml(xml, {
  Format: 'A4',
  MarginOptions: { Top: '15mm', Right: '10mm', Bottom: '15mm', Left: '10mm' },
  PageIndicator: { Format: 'Folha {page}/{pages}', Position: 'top-right', FontSize: 7 },
});

writeFileSync('out.pdf', pdf);
```

## Resource policy

`Image` and `Svg` load their `Source` from disk or the network. That is convenient for your own templates and
dangerous for templates written by someone else (a file path would be read from the machine, an internal URL would be
called). `options.Resources` controls it:

| Field | Default | Description |
| --- | --- | --- |
| `AllowLocalFiles` | `true` | read `Source` from the file system, images referenced inside an SVG, and font files named in `FontFamily` |
| `AllowRemote` | `true` | download `http(s)` sources |
| `MaxBytes` | 10 MB | largest accepted resource |
| `TimeoutMs` | 10 000 | download timeout |

`data:` URIs are always allowed (within `MaxBytes`). The HTTP server starts with local files and remote URLs **off**.
