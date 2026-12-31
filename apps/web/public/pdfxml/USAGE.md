# Using pdfxml

pdfxml is a library, a command line tool, an HTTP server and a browser bundle. All of them take the same XML.

## Library (Node.js ≥ 20)

```bash
npm install pdfxml
```

```ts
import pdfxml from 'pdfxml';
import { writeFileSync } from 'node:fs';

const xml = `
<Column FontFamily="Helvetica" FontSize="11" Padding="20" Gap="8">
  <Text TextType="title">Invoice **#123**</Text>
  <Table ColumnWidths="60%,20%,20%" BorderWidth="1">
    <THead><TRow><TCell>Item</TCell><TCell>Qty</TCell><TCell>Total</TCell></TRow></THead>
    <TRow><TCell>Rice 5 kg</TCell><TCell>2</TCell><TCell>55,80</TCell></TRow>
  </Table>
  <QRCode Value="https://example.com/pay/123" Width="3cm" />
</Column>`;

const pdf: Buffer = await pdfxml(xml, { Format: 'A4' });
writeFileSync('invoice.pdf', pdf);
```

`pdfxml(xml, options)` returns a `Buffer`. Options are listed in the [tag reference](TAGS.md#page-options).

### Receipts and labels

```ts
// 80 mm receipt as tall as its content
await pdfxml(xml, { Width: '8cm', Height: 'auto', MarginOptions: { Top: '3mm', Right: '3mm', Bottom: '3mm', Left: '3mm' } });
```

### Untrusted XML

If the XML comes from users, turn off file and network access for images:

```ts
await pdfxml(xml, { Resources: { AllowLocalFiles: false, AllowRemote: false } });
```

## Command line

```bash
npx pdfxml --xml=invoice.xml --output=invoice.pdf --format=A4
npx pdfxml --xml=label.xml --output=label.pdf --width=10cm --height=15cm --margin-top=5mm
```

| Flag | Meaning |
| --- | --- |
| `--xml`, `--output` | input and output files |
| `--format` | `A0`…`A6`, `LETTER`, `LEGAL` |
| `--landscape=true` | rotate the page |
| `--width`, `--height` | custom size (`--height=auto` fits the content) |
| `--margin-top/-right/-bottom/-left` | margins |

## HTTP server

```bash
npx pdfxml --server --port=6823
```

```bash
curl -X POST http://127.0.0.1:6823/ \
  -H "Accept: application/pdf" \
  -d '{"Xml":"<Text>Hello **world**</Text>","Format":"A6"}' -o hello.pdf
```

- `POST /` with `{ "Xml": "...", ...options }` returns the PDF (`Accept: application/pdf`) or a
  `data:application/pdf;base64,…` text (default, for compatibility).
- An empty `POST /` or `GET /health` returns `ALIVE`.

The server is **safe by default**: it listens on `127.0.0.1`, refuses bodies over 5 MB, and does not let documents
read local files or call URLs. To expose it, pick a token:

```bash
PDFXML_TOKEN=change-me npx pdfxml --server --host=0.0.0.0
# clients send:  Authorization: Bearer change-me
```

| Flag | Default | Meaning |
| --- | --- | --- |
| `--port` | 6823 | |
| `--host` | 127.0.0.1 | `0.0.0.0` exposes it; set a token |
| `--token` | `PDFXML_TOKEN` | require `Authorization: Bearer <token>` |
| `--cors` | off | `Access-Control-Allow-Origin` value |
| `--max-body` | 5242880 | bytes |
| `--allow-resources=true` | off | let documents load local files and remote URLs |

From code: `import { startServer } from 'pdfxml/server'`.

## Browser

The `web/` site bundles the library for browsers (`npm run site:build` creates `web/public/playground/pdfxml.browser.js`).
Rendering happens entirely on the visitor's machine: nothing is uploaded.

```html
<script type="module">
  import { pdfxml } from './pdfxml.browser.js';
  const pdf = await pdfxml('<Text>Hello</Text>', { Format: 'A6' });   // a Uint8Array-like Buffer
  window.open(URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })));
</script>
```

`Image`/`Svg` sources must be `data:` URIs or URLs that allow CORS; local files do not exist in the browser.

## Developing pdfxml

```bash
npm install
npm test            # builds, renders every test/*.xml to test/out/ and runs the library and server tests
npm run site:dev    # documentation site + playground
```
