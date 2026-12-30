# Shared Mind

Um cérebro em Markdown compartilhado entre você e suas IAs. O app, para desktop e Android, edita as notas e as sincroniza com um repositório do GitHub. A IA trabalha direto nesse repositório, guiada pelo `AGENTS.md` que o app cria.

## Começar

1. Crie no GitHub um repositório vazio e privado para as notas, separado deste.
2. Crie um token em Settings, Developer settings, Fine-grained tokens. Escolha só esse repositório e a permissão **Contents: Read and write**.
3. Abra o app e informe o endereço e o token.

## Rodar

Precisa do Node 24.

```bash
npm install
npm run desktop     # abre o app no computador
npm run android     # instala no aparelho conectado; precisa do Android SDK e do Java 21
```

Sem o Android SDK, o workflow **CI** do GitHub Actions gera o APK `shared-mind-apk`.

## Testar

```bash
npm run typecheck
npm test                               # regras, sincronização e conversão, com um servidor Git real
npx playwright install chromium        # só na primeira vez
npm run test:e2e                       # telas em celular, tablet, monitor e Electron
```

Em Linux sem tela, use `xvfb-run -a npm run test:e2e`.

## Estrutura

| Pasta | O que tem |
|---|---|
| `packages/model` | Tipos e o contrato `window.brain` |
| `packages/utils` | Links, mapa e validação de nomes, sem dependência de plataforma |
| `packages/services` | Git, conflitos, arquivos padrão e conversão de documentos |
| `apps/pages` | Interface em React, a mesma nos dois apps |
| `apps/desktop` | Electron |
| `apps/mobile` | Capacitor |

O design está em [docs/superpowers/specs](docs/superpowers/specs/2026-12-30-shared-mind-design.md).

## Gerar o instalador do desktop

```bash
npm run dist -w @shared-mind/desktop   # sai em apps/desktop/release
```

Gera AppImage, instalador do Windows ou DMG, conforme o sistema em que roda. Ainda sem assinatura digital, então Windows e macOS avisam ao abrir.
