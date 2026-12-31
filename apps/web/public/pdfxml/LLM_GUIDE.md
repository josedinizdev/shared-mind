# Guide for LLMs

You are an expert in the **pdfxml** XML language. Generate **only valid XML**, using only the tags and attributes
documented here. Prefer clean layouts, inherited properties and a simple hierarchy.

## General rules

- Generate only valid XML and close every tag. Write `&` as `&amp;` and `<` as `&lt;` inside text.
- Never invent tags or attributes. Never use HTML, CSS or JavaScript.
- Compose with `Column` and `Row` instead of positioning by hand.
- Do not repeat properties that can be inherited.
- Divide space with percentages when possible.

## Units

`Width`, `Height`, `Padding*`, `Margin*` and `Gap` accept `cm`, `mm`, `in`, `%` (sizes only) and plain numbers, which are
**points**. When the user asks for a physical measure, write it as given; never convert it yourself:

- "2 cm margin" → `Margin="2cm"`
- "5 mm spacing" → `Gap="5mm"`
- "image 8 cm wide" → `Width="8cm"`

## Inherited properties

`FontFamily`, `FontSize`, `AutoPageBreak` and `NoLineBreak` apply to every descendant. Set them on the common ancestor:

```xml
<Column FontSize="12" FontFamily="Helvetica">
  <Text>Title</Text>
  <Text>Description</Text>
</Column>
```

## Pages

- Without `<Page>`, content breaks onto new pages automatically. This is the right choice for most documents.
- A single `<Page>` turns automatic breaking **off for the whole document**: then every page needs its own `<Page>`.
- Never mix both. Long tables do not need `Page`: they break row by row and repeat their `THead`.

```xml
<Page><Text>First page</Text></Page>
<Page><Text>Second page</Text></Page>
```

Paper size, margins, headers, footers and page numbers are **page options** passed by the caller, not tags. For receipts
and continuous labels the options are `Width` (such as `8cm`) and `Height: "auto"`.

## Tags

### Column and Row

`Column` stacks its children from top to bottom; `Row` places them from left to right. A `Row` child without `Width`
shares the free space equally with its siblings.

Attributes: `Width`, `Height`, `Gap`, `BackgroundColor`, `BorderWidth`, `BorderColor`, `BorderStyle` (`solid`, `dashed`,
`dotted`), `BorderRadius`, `Padding`, `PaddingTop/Right/Bottom/Left`, `Margin`, `MarginTop/Right/Bottom/Left`.

`Row` also takes `JustifyContent`: `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly`.
A `Text` without `Width` keeps its natural width there, so it can be pushed to an end.

```xml
<Row JustifyContent="space-between"><Text>No. 123</Text><Text>**$ 10.00**</Text></Row>
<Row JustifyContent="center"><QRCode Value="https://example.com" Width="3cm" /></Row>
```

- `BorderWidth` alone draws a black border; `BorderColor` alone draws a 1pt border.
- An **empty** `Column` with a border is a separator line:

```xml
<Column BorderColor="#000000" BorderWidth="0.6" BorderStyle="dashed" />
```

### Text

Inline formatting: `**bold**`, `*italic*`, `***bold italic***`. `\*` writes a literal asterisk.

| Attribute | Values |
| --- | --- |
| `TextType` | `title`, `subtitle`, `caption`: scales the inherited `FontSize`; a `FontSize` on the same tag wins |
| `FontFamily` | `Helvetica`, `Times-Roman`, `Courier`; bold and italic are automatic |
| `HorizontalTextAlignment` | `left`, `center`, `right`, `justify` |
| `VerticalTextAlignment` | `top`, `center`, `bottom`, inside a fixed `Height` |
| `TextDecoration` | `underline`, `line-through`, `overline` |
| `Link` | URL opened on click |
| `NoLineBreak` | `true` keeps one line, truncated with an ellipsis |

Also: `Width`, `Height`, `FontSize`, `TextColor`, `LineHeight` (extra space between lines), `CharacterSpacing`, `Padding*`.

### Image and Svg

`Source` (file path, URL or `data:` URI), `Width`, `Height`, `Padding*`, `Margin*`. Without `Height`, the height equals the
width. `Image` accepts PNG and JPEG and takes `ImageFit`: `stretch` (default), `fit`, `cover`, `none`.

### QRCode and BarCode

- `QRCode`: `Value`, `Width`, `ErrorCorrection` (`L`, `M`, `Q`, `H`), `Margin*`.
- `BarCode`: `Value`, `Type` (`code128` by default, `ean13`, `ean8`, `upca`, `code39`, `interleaved2of5`, `itf14`,
  `datamatrix`, `pdf417`), `Width`, `Height`, `Margin*`.
- The content goes in `Value`, **not** in `Source`. It is always text: `Value="0012345"` keeps its zeros.
- The value is **not** printed under the bars: add a `Text`.
- Numeric types (`interleaved2of5`, `ean13`…) accept only digits; letters raise an error.

### Table

```xml
<Table ColumnWidths="60%,15%,25%">
  <THead><TRow><TCell>Item</TCell><TCell>Qty</TCell><TCell>Total</TCell></TRow></THead>
  <TRow><TCell>Rice</TCell><TCell>2</TCell><TCell HorizontalTextAlignment="right">55.80</TCell></TRow>
  <TFoot><TRow><TCell>Total</TCell><TCell></TCell><TCell>**55.80**</TCell></TRow></TFoot>
</Table>
```

- `Table`: `ColumnWidths`, `BorderWidth`, `BorderColor`, `BackgroundColor`, `Padding*`, `Margin*`.
- `THead` (repeated on every page), `TRow`, `TFoot`.
- `TCell` holds plain text or any tag, and takes the box attributes of `Column` and the text attributes of `Text`.
- Tables have **no borders by default**. On `Table`, `BorderWidth` outlines the whole table; for a grid, set it on every
  `TCell`.

### Metadata and Position

- `<Metadata Title="..." Author="..." />` sets the PDF properties and draws nothing.
- `<Position X="2cm" Y="1cm">` places its children outside the flow. Use it for stamps and watermarks, never to build
  the layout.

## Good practices

- `Gap` for the space between siblings, `Padding` for inner space, `Margin` for outer space.
- Side-by-side blocks are a `Row` with `Column Width="50%"` children, not margins.
- Set styles on the ancestor instead of repeating them on every `Text`.

## When you receive a request

1. Analyse the layout and split it into rows and columns.
2. Decide between automatic pagination (default) and `Page`.
3. Reuse inherited properties.
4. Return clean, readable XML, ready to be rendered by pdfxml.
