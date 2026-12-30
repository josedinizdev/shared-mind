import type { ReactNode } from 'react'
import { Copy } from 'lucide-react'

// GitHub documents these parameters: they fill in its forms.
const NEW_REPOSITORY = 'https://github.com/new?name=cerebro&visibility=private'
const NEW_TOKEN = 'https://github.com/settings/personal-access-tokens/new?name=Shared+Mind&description=Notas+do+Shared+Mind&expires_in=365&contents=write'

const Out = ({ to, children }: { to: string; children: ReactNode }) => <a className="button out" href={to} target="_blank" rel="noreferrer">{children}</a>
const Drawing = ({ label, children }: { label: string; children: ReactNode }) => <div className="drawing" role="img" aria-label={`Ilustração: ${label}`}>{children}</div>

export function TokenGuide({ open }: { open: boolean }) {
  return (
    <details className="guide" open={open}>
      <summary>Como criar o token, passo a passo</summary>
      <ol>
        <li>
          <b>Crie o repositório das notas.</b> Pule se já tiver um. O link abre o GitHub com o nome e o modo privado preenchidos. Clique em <b>Create repository</b> e copie o endereço da página para o campo Repositório.
          <Out to={NEW_REPOSITORY}>Criar repositório no GitHub</Out>
        </li>
        <li>
          <b>Abra o formulário do token.</b> Nome, validade de 365 dias e permissão já vão preenchidos.
          <Out to={NEW_TOKEN}>Criar token no GitHub</Out>
        </li>
        <li>
          <b>Escolha o repositório.</b> Em <b>Repository access</b>, marque <b>Only select repositories</b> e selecione só o das notas.
          <Drawing label="em Repository access, a opção Only select repositories marcada, com voce/cerebro selecionado">
            <strong>Repository access</strong>
            <span>○ Public repositories</span>
            <span>○ All repositories</span>
            <span className="mark">◉ Only select repositories</span>
            <span className="mark box">voce/cerebro</span>
          </Drawing>
        </li>
        <li>
          <b>Confira a permissão.</b> Em <b>Permissions</b>, <b>Contents</b> precisa estar em <b>Read and write</b>. O GitHub inclui <b>Metadata</b> sozinho. Não precisa de mais nada.
          <Drawing label="em Permissions, Contents com Read and write e Metadata com Read-only">
            <strong>Permissions</strong>
            <span className="mark pair"><span>Contents</span><span>Read and write</span></span>
            <span className="pair"><span>Metadata</span><span>Read-only</span></span>
          </Drawing>
        </li>
        <li>
          <b>Gere e copie.</b> Clique em <b>Generate token</b> e copie o código que começa com <code>github_pat_</code>. O GitHub só mostra esse código uma vez.
          <Drawing label="o token gerado, com o botão de copiar ao lado">
            <span className="pair"><span>github_pat_••••••••</span><span className="mark"><Copy /></span></span>
          </Drawing>
        </li>
        <li><b>Cole no campo Token de acesso</b> e clique em <b>Conectar</b>.</li>
      </ol>
      <p className="hint">O token vale como uma senha: não envie a ninguém. Se perder ou vencer, crie outro por aqui. As ilustrações são simplificadas, e a tela do GitHub pode mudar um pouco.</p>
    </details>
  )
}
