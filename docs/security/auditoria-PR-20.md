# Auditoria de segurança: PR #20 (Tarefa #2)

- PR: https://github.com/marcelosftelles/oticas-avam-site/pull/20
- Branch / commit: `backend/setup-astro` @ `5648746`
- Escopo: base do projeto (Astro 7.4.13 estático + Tailwind 4.3.5 via `@tailwindcss/vite`), `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `tsconfig.json`, `astro.config.mjs`. Sem páginas. Cabeçalhos HTTP fora do escopo (#3).
- Data: 28/11/2026. Auditor: Security. Ambiente: Node 24.20.0, npm 11.19.0, worktree isolado.

## Veredito

**APROVADO**

Contagem: CRÍTICA 0 | ALTA 0 | MÉDIA 0 | BAIXA 1 | INFORMATIVA 2

## Verificações

| Item | Resultado | Evidência |
|---|---|---|
| Vulnerabilidades conhecidas | 0 | `npm audit --package-lock-only` e, após instalar, `npm audit`: "found 0 vulnerabilities" |
| Origem dos pacotes | 310 de 310 entradas com `resolved` vêm de `https://registry.npmjs.org`. Nenhuma dependência git, `file:` ou URL de tarball externa | leitura do `package-lock.json` (lockfileVersion 3, 316 entradas) |
| Integridade | Todas as entradas com `resolved` têm `integrity` `sha512-`. As 6 sem `resolved` são dependências empacotadas (`inBundle: true`) de `@tailwindcss/oxide-wasm32-wasi`, cobertas pela integridade do pacote pai | idem |
| Integridade das dependências diretas | `astro@7.4.13`, `tailwindcss@4.3.5` e `@tailwindcss/vite@4.3.5`: hash do lock igual ao publicado no registro. Mantenedores esperados (equipe Astro, equipe Tailwind Labs). As três versões são a `latest` | `npm view <pacote>@<versão> dist.integrity maintainers` |
| Assinaturas do registro | 208 de 208 pacotes instalados com assinatura válida. 88 com atestado de procedência | `npm audit signatures` |
| Instalação reproduzível | `npm ci --ignore-scripts` instala 202 pacotes sem erro. `npm run build` conclui (0 páginas). `git status` limpo depois do build | comandos no worktree |
| Scripts de instalação | Só `fsevents@2.3.3` declara script de instalação: pacote opcional, só para macOS, dependência conhecida do Vite. Não é instalado em Windows nem em Linux (Vercel). Os scripts `prepare` de outras dependências não rodam quando o pacote vem do registro | `hasInstallScript` no lock; `npm query ":attr(scripts, [preinstall|install|postinstall|prepare])"` |
| Versões fixas | As três dependências diretas estão sem `^` ou `~` | `package.json` |
| Segredos no código e no histórico | Nada encontrado no diff do PR nem no histórico. Nenhum `.env`, `.pem` ou `.key` versionado em nenhuma branch | busca por padrões de chave, token, senha, `ghp_`, `AKIA`, `BEGIN ... KEY` em `git log -p`; `git log --all --name-only` |
| `.env.example` | Só comentários, sem variável nem valor. Orienta a não usar `PUBLIC_` em segredo | arquivo |
| `.gitignore` | Cobre `node_modules/`, `dist/`, `.astro/`, `.env`, `.env.*` (exceto `.env.example`) e `.vercel/`. O BOM UTF-8 na primeira linha não quebra a regra | `git check-ignore -v` em `node_modules/...`, `dist`, `.astro`, `.env`, `.env.local`, `.env.production`, `.vercel/x` |
| Configuração | `output: "static"`; nenhuma integração além do plugin do Tailwind; nenhum recurso de terceiros | `astro.config.mjs`, `src/styles/global.css` |

## Achados

```
[BAIXA] .gitignore não cobre arquivos de credencial comuns
Onde: .gitignore
Risco: um .npmrc com token de autenticação do npm, ou um certificado/chave
(.pem, .key) salvo por engano na pasta, poderia ser commitado e ficaria
público no histórico do repositório.
Evidência: git check-ignore .npmrc x.pem não retorna regra (arquivos não ignorados).
Correção proposta: acrescentar ao .gitignore as linhas `.npmrc`, `*.pem` e `*.key`.
Se um dia o projeto precisar de um .npmrc sem segredo, versionar com exceção
explícita (`!.npmrc`) e revisar no gate. Dono: Backend. Pode entrar neste PR ou no #3.
```

```
[INFORMATIVA] Telemetria do Astro ligada por padrão
Onde: astro dev / astro build (local e na Vercel)
Risco: baixo. O Astro envia dados anônimos de uso ao projeto Astro. Não há
dado de visitante, mas é tráfego para terceiro durante o build.
Evidência: comportamento padrão do CLI do Astro (desligado neste teste com
ASTRO_TELEMETRY_DISABLED=1).
Correção proposta: definir ASTRO_TELEMETRY_DISABLED=1 nas variáveis de ambiente
da Vercel e do CI. Dono: Backend (#3) e QA (#4). Não bloqueia.
```

```
[INFORMATIVA] Dependência opcional com script de instalação (fsevents)
Onde: package-lock.json, node_modules/fsevents@2.3.3
Risco: nenhum hoje. Só roda em macOS e é dependência legítima do Vite.
Evidência: único hasInstallScript do lock.
Correção proposta: nenhuma. No CI (#4), usar `npm ci` e rodar `npm audit signatures`;
o gate passa a sinalizar qualquer novo pacote com script de instalação.
```

## Observação para o time

Com a decisão do Celo de que PR aprovado nos três gates vai para `main` e `main` é produção, ficam mais importantes os itens da seção 7 de `REQUISITOS.md` (PR #21), que o Celo confere: branch `main` protegida exigindo PR e CI, e dois fatores no GitHub e na Vercel.
