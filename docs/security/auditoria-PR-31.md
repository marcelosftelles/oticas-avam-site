# Gate de segurança do PR #31

**REPROVADO** para `183450170f8f9465447cbe11619db04279aa0dde`. 0 críticos, 1 alto, 3 médios, 0 baixos e 0 informativos.

## Achados

### Alta · A varredura de segredos imprime o conteúdo detectado

- **Onde:** `.github/workflows/qa.yml:58–64`.
- **Risco:** Se houver uma credencial desconhecida do mecanismo de mascaramento do GitHub no bundle, o próprio CI pode copiá-la para o log do repositório público, inclusive quando o PR é reprovado. A revisão não identificou credencial real neste PR.
- **Evidência:** `grep -rEIn` imprime a linha inteira ao encontrar correspondência. A falha e a mensagem genérica vêm depois. Além disso, a condição atual trata erro de leitura do scanner como ausência de achado.
- **Correção proposta — QA:** Use um scanner com saída redigida ou descarte a saída bruta e reporte só a regra e o caminho. Faça o job falhar tanto na detecção quanto em erro do scanner. Cubra presença, ausência e erro com testes de marcador fictício, sem expor valores.

### Média · Cabeçalhos do preview ficam fora do check obrigatório

- **Onde:** `tests/security/headers.spec.ts:6–30`, `tests/support/site.ts:8–10` e `.github/workflows/qa.yml:143–147`.
- **Risco:** O gate pode ficar verde mesmo quando a Vercel deixa de aplicar uma proteção exigida.
- **Evidência:** O spec exige `BASE_URL` e `CHECK_HEADERS=1`, ausentes no CI. Em execução manual, testa a presença dos sete cabeçalhos, mas aceita HSTS com `preload`, deixa quatro permissões sem conferir e verifica apenas `frame-ancestors` como diretiva CSP obrigatória. Não compara a política em meta nem confirma os status esperados da home e da rota 404.
- **Correção proposta — QA:** Rode o spec contra o preview associado ao PR e ao commit, com origem validada. Confira os valores e diretivas de `docs/security/headers.md`, a CSP em meta quando houver HTML e o status das rotas. Acrescente página interna e API quando existirem.

### Média · A ferramenta de QA não tem auditoria obrigatória das dependências no CI

- **Onde:** `.github/workflows/qa.yml:51–55,99–106`.
- **Risco:** Uma vulnerabilidade alta nova nas ferramentas que rodam no runner pode passar pelo gate.
- **Evidência:** A etapa de auditoria explícita roda só na raiz com `--omit=dev`. O pacote `tests/` instala as ferramentas pelo lockfile, mas o workflow não executa ali uma auditoria com limite que reprove o job. A auditoria manual de `tests/` retornou zero vulnerabilidades conhecidas.
- **Correção proposta — QA:** Adicione uma etapa explícita no job unitário, por exemplo `npm audit --prefix tests --include=dev --audit-level=high`.

### Média · O estado sem páginas pode continuar verde após o pré-lançamento

- **Onde:** `.github/workflows/qa.yml:65–76,226–249`.
- **Risco:** Quando o check virar barreira de produção, um build vazio pode passar sem Playwright, axe ou Lighthouse.
- **Evidência:** O check final trata `failure` e `cancelled` como falha. O caminho sem páginas emite aviso e retorna sucesso inclusive com o modo pré-lançamento desligado. Neste PR, o GitHub registrou build, unitários e gate verdes e pulou os testes de página porque a branch não tem páginas.
- **Correção proposta — QA:** Preserve o aviso para a fase sem páginas. A partir do lançamento, exija pelo menos uma página e o sucesso explícito das etapas obrigatórias. Orquestrador configura a proteção da `main` após a correção e mantém revisão das mudanças no workflow.

## Controles conferidos

- O workflow usa `pull_request` para `main` e `workflow_dispatch`, com runners hospedados pelo GitHub, `contents: read` e `persist-credentials: false`. Não usa `pull_request_target`, credenciais explícitas nem permissões adicionais. Os quatro SHAs completos conferem com os repositórios oficiais da organização `actions`. `ASTRO_TELEMETRY_DISABLED=1` e `DO_NOT_TRACK=1` estão no ambiente.
- `npm ci --prefix tests` usa lockfile próprio. Conferi 367 entradas no lockfile com origem no registro npm e integridade. A instalação local sem scripts, a checagem de tipos e 28 testes unitários passaram. `npm audit --include=dev --json` em `tests/` retornou zero vulnerabilidades conhecidas. A busca por padrões comuns de credenciais no histórico do PR também não encontrou correspondências.
- A API do GitHub mostrou que o check ainda não está configurado como obrigatório em `main`. A auditoria não alterou a proteção da branch.

[PR #31](https://github.com/marcelosftelles/oticas-avam-site/pull/31) · [Execução do CI](https://github.com/marcelosftelles/oticas-avam-site/actions/runs/46221941458) · [Logs do GitHub Actions](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs)
