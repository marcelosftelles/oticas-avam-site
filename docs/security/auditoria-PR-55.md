# Gate de segurança do PR #55

**APROVADO** para `270ec656f4ab6676427da7eff4762899b6aba71b` (feed do Instagram, issue #47). Contagem: **0 críticos, 0 altos, 0 médios, 2 baixos novos (+1 baixo persistente da barra da Vercel), 3 informativos**.

## Achados

| # | Sev. | Onde | Risco | Correção | Dono |
|---|------|------|-------|----------|------|
| 1 | Baixo | `docs/instagram/GUIA-CELO.md`, passo 4 | O guia permite marcar o token também em **Preview**. Todo build de branch executa `scripts/instagram-sync.mjs` daquela branch com o token à mão; código alterado numa branch poderia exfiltrá-lo (o gate só barra o merge, não o build do preview). Impacto limitado: token só de leitura de posts públicos. | Guia: Production apenas; remover "marque Preview também". | Backend |
| 2 | Baixo | `scripts/instagram-sync.mjs:101-118`, guia "Renovação" | A Meta não documenta se a renovação devolve outro token. Se devolver e o antigo não for estendido, o token salvo vence em 60 dias sem aviso além de uma linha no log do build; o site volta ao fallback (disponibilidade, não vazamento). A renovação só roda se houver ≥1 post. Teste com servidor falso: o aviso aparece e o novo token não é impresso. | Manter o lembrete de 45 dias e conferir o log na primeira renovação real; opcional: o script avisar com `::warning::` em CI. | Backend / Celo |
| 3 | Baixo (persistente) | Preview da Vercel | A barra de feedback injetada pela Vercel é bloqueada pela CSP (já registrado nos PRs #34 e #50). Não afeta produção. | Desligar a barra no preview. | Backend |
| 4 | Info | `src/components/InstagramFeed.astro` | `alt` vem da legenda (até 120 caracteres), que pode citar pessoas marcadas. São dados já públicos no perfil da loja. Texto fica inerte: HTML na legenda não executa (aspas e `&` escapados pelo Astro; `<script>` dentro de `alt` é só texto). | Nenhuma; o Celo ciente. | Celo |
| 5 | Info | `package-lock.json` | `sharp 0.35.6` passou de opcional a dependência direta, versão fixa. Sem script de instalação (só `fsevents`, macOS, já existia); tudo de registry.npmjs.org com integridade. 6 entradas sem integridade são dependências WASM do Tailwind já existentes, fora deste PR. `npm audit`: 0 vulnerabilidades. | Nenhuma. | n/a |
| 6 | Info | `.github/workflows/rebuild-instagram.yml` | O Deploy Hook é segredo: quem o tiver dispara deploys de `main`. Se vazar, recriar o hook na Vercel. GitHub desativa cron após 60 dias sem atividade (já no guia). | Nenhuma. | Celo |

## Verificações (evidências)

- **Token em log (ponto 1)**: com servidor falso em 127.0.0.1 e token sentinela, o log não contém o token nem o token novo devolvido. O script registra só status HTTP, código de erro e `error.name`. `redirect: "error"` impede enviar o token por redirecionamento. `INSTAGRAM_API_BASE` só vale para 127.0.0.1.
- **Token no bundle**: varredura de `dist/` por `access_token` e pelos tokens de teste: 0 ocorrências. Variável sem `PUBLIC_`; `.env.example` sem valor; nenhum segredo no diff nem nos commits do PR.
- **Workflow (ponto 2)**: `permissions: {}`, sem actions de terceiros, sem `pull_request_target`, secret só via `env`, `timeout-minutes: 5`, saída do curl descartada, ausência do secret vira aviso. Cron e `workflow_dispatch` só rodam na branch padrão e com acesso de escrita.
- **Validação de imagens e permalinks (ponto 3)**, teste com 7 itens maliciosos: host `evil.example` e `x.cdninstagram.com.evil.example` nunca foram requisitados; permalink fora de `www.instagram.com` descartado; `id` com `../` descartado; resposta `text/html` descartada; redirecionamento bloqueado. Só o item válido virou `1.webp` (reconvertido por sharp, 720 px).
- **HTML/CSP**: nenhum domínio da Meta no HTML; links dos posts com `rel="noopener noreferrer"`; `img-src 'self' data:` e `astro.config.mjs` inalterados; a meta CSP e os cabeçalhos do preview batem com `headers.md`. Preview (fallback, 0 posts): 200, HSTS e `frame-ancestors 'none'` presentes.
- **Guia (ponto 4)**: diz "nunca mande o token no chat nem o coloque no GitHub"; o token só vai à Vercel; só o Deploy Hook vai ao GitHub Secrets. `.gitignore` cobre `instagram.generated.json` e `public/img/instagram/`.
- `npm ci` e `npm run build` (sem token e com feed de teste) passaram; Node do build ≥ 22.23.4 conforme `engines`.

## Não verificado

- Resposta real da Meta (não há token): formato da renovação e da API vêm só da documentação e do contrato do script.
- Build de produção com token na Vercel e o comportamento do cron no GitHub.
