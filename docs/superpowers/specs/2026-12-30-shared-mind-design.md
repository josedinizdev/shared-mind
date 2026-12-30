# Shared Mind: design da v1

Status: aprovado em 2026-12-30

Itens marcados com **(proposta)** são escolhas de quem escreveu, ainda não confirmadas pelo José.

## Intenção

Um cérebro central, em Markdown, compartilhado entre uma pessoa e suas IAs. O repositório GitHub é a fonte da verdade. A pessoa usa o app; a IA lê e edita o repositório diretamente, sem o app. Por isso o repositório precisa se explicar sozinho.

## Objetivos

1. Ler, criar, editar, renomear e apagar notas Markdown no desktop e no celular.
2. Ligar notas com `[[links]]` e ver o conjunto em grafo.
3. Buscar no texto das notas.
4. Fazer pull e push de dentro dos dois apps.
5. Criar no repositório os arquivos que ensinam a IA a trabalhar nele.
6. Gerar um mapa das ligações entre as notas e enviá-lo ao GitHub, para a IA consultar sem ler tudo.

## Fora da v1

Chat ou chamada a modelos de IA, plugins, temas, canvas, painéis divididos, vários repositórios, sincronização em segundo plano e publicação em lojas.

## O que seria um fracasso

- Perder texto da pessoa ou da IA.
- A IA precisar do app para entender o repositório.
- Manter duas lógicas de sincronização, uma por plataforma.

## Restrições

- Electron no desktop, Capacitor no mobile, sem API própria.
- Monorepo com npm workspaces.
- Funções que dependem do Node ficam em `services` e/ou `utils` e chegam ao front por um objeto global.
- O Capacitor não executa Node.
- As notas ficam em um repositório separado do código.

## Abordagens consideradas

| | Como | Troca |
|---|---|---|
| **A (escolhida)** | `isomorphic-git` nos dois apps | Um código só; mais lento em repositórios grandes; só HTTPS |
| B | Git do sistema no desktop, `isomorphic-git` no mobile | Desktop mais rápido; exige Git instalado e duplica sincronização e conflito |
| C | API REST do GitHub no mobile | Não é pull/push de verdade; duplica a lógica e consome a cota da API |

A foi escolhida porque o tratamento de conflito é a parte mais arriscada e deve existir uma vez só.

## Estrutura

```
packages/
  model/      tipos: Note, SyncResult, BrainApi
  utils/      funções puras: links, grafo, mapa, renomear links, validar caminho
  services/   notas, sincronização e arquivos padrão; recebe fs, http e token
apps/
  pages/      interface React + Vite, usada pelos dois apps
  desktop/    Electron: processo principal e preload
  mobile/     Capacitor: adaptadores de http, token e compartilhamento
  web/        Next.js: adaptadores de http e token
```

TypeScript em tudo. Editor com CodeMirror e grafo com `force-graph`. **(proposta)**

`pages` não importa `services`, Electron nem Capacitor. Ela só conhece `window.brain`:

```ts
interface BrainApi {
  repository(): Promise<string | null>
  connect(url: string, token: string): Promise<SyncResult>
  load(): Promise<Note[]>              // todas as notas, { path, text }
  write(path: string, text: string): Promise<void>
  rename(from: string, to: string): Promise<void>
  remove(path: string): Promise<void>
  pull(): Promise<SyncResult>
  sync(): Promise<SyncResult>          // commit, pull e push
  files(): Promise<string[]>           // anexos
  readFile(path: string): Promise<Uint8Array>
  attach(name: string, bytes: Uint8Array): Promise<string>
  history(after?: string): Promise<Commit[]>
  versions(commit: string, path: string): Promise<{ before: string; after: string }>
}
```

- **Desktop:** `services` roda no processo principal, com o `fs` do Node. O preload publica `window.brain` com `contextBridge`, via IPC.
- **Mobile:** `services` roda na webview, com `@capacitor/filesystem` e HTTP nativo, porque o GitHub não libera CORS para o Git. O app define `window.brain` antes de carregar a interface.

- **Web:** o mesmo código da webview, com arquivos no IndexedDB e token no `localStorage`. Só uma aba por vez, garantida por Web Locks. O Git passa por um `rewrite` do Next, na mesma origem, limitado aos três caminhos do Git no `github.com`. Não há banco nem função de servidor.

Busca e grafo são calculados em memória a partir de `load()`.

## Armazenamento local

As notas são lidas direto dos objetos do Git. O que ainda não foi sincronizado fica em `drafts.json`. Não há pasta com os arquivos soltos: milhares de arquivos pequenos são lentos no celular, e um nome criado pela IA pode ser inválido no Windows.

O merge é próprio, por arquivo, porque o do `isomorphic-git` falha quando um lado edita e o outro apaga.

## Conexão

A pessoa informa a URL HTTPS do repositório, já criado no GitHub, e um token *fine-grained* com acesso só a ele e permissão `Contents: read and write`. O app clona o branch padrão, cria os arquivos que faltarem e faz commit e push. Um repositório vazio recebe o primeiro commit em `main`.

Conectar de novo à mesma URL troca o token e mantém a cópia local. Outra URL é recusada na v1.

A cópia local fica na pasta de dados do app. **(proposta)**

## Arquivos padrão

Criados só quando não existem. Nada é sobrescrito.

```
AGENTS.md         regras para a IA
CLAUDE.md         uma linha: @AGENTS.md
index.md          mapa do cérebro
inbox/.gitkeep    capturas ainda sem organizar
people/.gitkeep   uma nota por pessoa
projects/.gitkeep uma nota por projeto
notes/.gitkeep    o resto, uma ideia por arquivo
files/.gitkeep    anexos e seus .desc.md
```

A pasta `graph/` também é criada na conexão, mas é gerada pelo app (ver Mapa do cérebro).

O `AGENTS.md` diz:

- para que serve o repositório e cada pasta;
- comece por `index.md` e o mantenha atualizado;
- leia `graph/REPORT.md` para se orientar e consulte `graph/graph.json` para achar notas ligadas; não edite `graph/`, e em caso de diferença valem as notas;
- faça pull antes de editar; commits pequenos; push ao terminar; nunca force push;
- pessoas em `people/`, projetos em `projects/`, ligados por `[[links]]`; é só organização de pastas, sem lógica no app;
- uma ideia por arquivo, com nome único em todo o repositório;
- nomes sem `\ / : * ? " < > |` e sem diferir de outro só por maiúsculas;
- ligue notas com `[[Nome]]`; ao renomear, atualize os links;
- ao encontrar `(conflito ...)`, junte o conteúdo na nota original e apague a cópia;
- nunca grave senhas, tokens ou chaves.

## Notas e links

- Nota é todo `.md` fora de `.git`. `AGENTS.md`, `CLAUDE.md` e a pasta `graph/` não entram no grafo nem na lista de notas.
- São aceitos `[[Nome]]`, `[[pasta/Nome]]`, `[[Nome|texto]]` e `[[Nome#seção]]`. Links em blocos de código são ignorados.
- A busca do destino ignora maiúsculas. Com nomes repetidos, vale o primeiro caminho em ordem alfabética.
- Link para nota inexistente vira um nó apagado no grafo; abri-lo cria a nota em `notes/`.
- Notas novas nascem em `inbox/`. O nome é único no cérebro inteiro, porque os links levam só o nome.
- Renomear pelo app atualiza os links das outras notas.

## Pessoas em projetos

A nota do projeto lista as pessoas em `## Pessoas`, com `[[Nome]]`. A nota da pessoa mostra os projetos em "Citada por". É só convenção, sem lógica no app.

## Anexos

`Contrato.pdf` ganha `Contrato.desc.md` ao lado, com o conteúdo em Markdown. Se outro anexo já usa esse nome, fica `Contrato.pdf.desc.md`.

- Conversão por [markitdown-ts](https://github.com/dead8309/markitdown-ts), porte do MarkItDown que roda também na webview: PDF, DOCX, XLSX, HTML, CSV e IPYNB. PPTX é lido por código próprio.
- Acontece ao adicionar o arquivo e ao sincronizar, para os que chegaram pelo GitHub. É refeita se o original mudar.
- Imagens e outros formatos ficam para a IA, conforme o `AGENTS.md`.
- Limite de 50 MB por arquivo.

## Tela inicial

Histórico de commits, do mais novo ao mais antigo. Cada um mostra autor, hora e arquivos, e cada arquivo abre as linhas que entraram e saíram. Mudanças em `graph/` não aparecem.

## Mapa do cérebro

Inspirado no [graphify](https://github.com/Graphify-Labs/graphify), que não pode ser embutido: é Python, o Capacitor não o executa, e a leitura de documentos dele depende de um modelo de IA. O app gera o mapa em TypeScript, sem IA e sem internet, igual nos dois aparelhos:

```
graph/graph.json   notas, ligações e grupos
graph/REPORT.md    resumo em Markdown para a IA e para pessoas
```

- **Ligações:** `EXTRACTED` quando há um `[[link]]`; `INFERRED` quando o texto cita o nome de outra nota sem ligar. Nomes com menos de 4 letras não geram `INFERRED`. **(proposta)**
- **Grupos:** notas muito ligadas entre si, calculadas com `graphology` e `graphology-communities-louvain`.
- **`REPORT.md`:** notas mais ligadas, grupos, notas soltas, links quebrados e ligações sugeridas.
- **No app:** a mesma informação colore o grafo por grupo e mostra as ligações sugeridas em tracejado.

O resultado é determinístico: ordem fixa, semente fixa e nenhuma data. Notas iguais geram arquivos idênticos, então só há commit quando algo mudou.

Limite: o mapa é atualizado quando o app sincroniza. Se a IA editar sem o app, ele fica defasado até a próxima sincronização.

Quem quiser perguntas em linguagem natural pode rodar o graphify original sobre o clone do repositório, por fora do app.

## Telas

```
Desktop                                      Celular
+-----------+----------------------------+   +------------------+
| Buscar    |  minha-nota     [Sincron.] |   | Notas  [Sincron.]|
| inbox/    |                            |   | Buscar           |
|   ideia   |  # Minha nota              |   | ideia            |
| notes/    |  Liga com [[outra]]        |   | minha-nota       |
|   outra   |                            |   |                  |
|   minha   |----------------------------|   |                  |
| [Grafo]   |  Links: outra  Citada: x   |   | [Notas]  [Grafo] |
+-----------+----------------------------+   +------------------+
```

- O visual segue o Obsidian, com CSS próprio. O editor esconde as marcas do Markdown fora da linha em edição e salva sozinho após uma pausa na digitação.
- O painel de links lista os destinos e quem cita a nota. É a forma de navegar nos dois apps. **(proposta)**
- No grafo dá para mover, aproximar e tocar em um nó para abrir a nota. Quanto mais ligações, maior o nó.

## Sincronização

`pull()` roda ao abrir o app e executa os passos 1 a 3. `sync()` roda no botão e executa todos:

1. Salvar o editor e fazer commit das mudanças locais, se houver.
2. Buscar o branch remoto.
3. Avançar o branch ou fazer merge.
4. Gerar `graph/` de novo a partir das notas e fazer commit, se mudou.
5. Enviar. Se o remoto mudou nesse intervalo, voltar ao passo 2, no máximo 3 vezes.

Só uma operação roda por vez, e o editor fica somente leitura enquanto ela dura. Depois, as notas são recarregadas.

**Conflitos**

| Situação | Resultado |
|---|---|
| Trechos diferentes da mesma nota | Merge automático |
| Mesmo trecho | Fica a versão do GitHub; a local vira `Nome (conflito AAAA-MM-DD HHMMSS).md` na mesma pasta |
| Um lado editou e o outro apagou | Fica a versão editada |
| Arquivos em `graph/` | Nunca geram cópia; são refeitos no passo 4 |

O app avisa quais cópias criou. Os commits usam o nome `Shared Mind Desktop` ou `Shared Mind Mobile`. **(proposta)**

**Erros**

- Sem internet: o app funciona normalmente, e as mudanças ficam no aparelho.
- Token inválido ou expirado: pede outro token, sem tocar nas notas.
- Falha no meio da operação: o commit local do passo 1 já preservou o texto. A próxima sincronização recomeça dele.

## Segurança

- O token fica cifrado: `safeStorage` no desktop, Keychain ou Keystore no celular. Sem cifra disponível no sistema, o app pede o token a cada abertura em vez de gravá-lo em texto puro.
- `window.brain` nunca devolve o token, e ele não vai para logs nem para a configuração do Git.
- Na web o token fica legível no perfil do navegador. A CSP só permite conexões com o próprio site.
- `services` recusa caminhos absolutos, com `..` ou dentro de `.git`.
- Electron com `contextIsolation` e `sandbox` ligados e `nodeIntegration` desligado.
- O conteúdo das notas nunca é inserido como HTML.

## Testes

- `utils`: links, grafo, mapa (inclusive saída idêntica em duas execuções), renomear e validação de caminho.
- `services`: sincronização contra um servidor Git HTTP local, cobrindo repositório vazio, arquivos padrão já existentes, cada linha da tabela de conflitos, push recusado e falha no meio.
- Telas com Playwright: o app mobile no navegador em 320, 412, 820 e 1440 px, a versão web em 412 e 1440 px, e o Electron, todos contra um servidor Git real.
- Verificação manual em um computador e em um celular reais.

## Ordem de construção

1. **Provar o Git no celular**, antes de qualquer tela: clonar, editar e enviar em um aparelho Android real. Meta: clonar 1.000 notas em até 60 s e sincronizar uma edição em até 10 s. **(proposta)** Se falhar, a abordagem volta para discussão.
2. `utils` e `services`, com testes.
3. Interface e desktop.
4. Mobile.

Android primeiro, iOS depois. **(proposta)** O iOS exige um Mac com Xcode. O Codespace atual não tem SDK Android, então o teste no aparelho depende de uma máquina com ele ou de um APK gerado no GitHub Actions.

## A cargo de quem constrói

Aparência, tempo do salvamento automático, plugin de armazenamento seguro no celular, empacotamento do Electron e formato do IPC.
