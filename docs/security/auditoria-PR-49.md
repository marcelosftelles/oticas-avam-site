# Gate de segurança do PR #49

**APROVADO** para `643ac7900996c1ce48371b038a65321c62c8eb40`. Tarefa: dados do WhatsApp (#6; integração #16). Contagem: **0 críticos, 0 altos, 0 médios, 0 baixos, 1 informativo**.

## Escopo e evidências

- Head do PR confirmado via `gh pr view 49`. Diff contra a base limitado a `src/data/empresa.json`, `src/data/README.md` e `docs/INVENTARIO.md`.
- `company.contacts.whatsapp.number` é `558186857441`: corresponde exatamente a `+55 81 8685-7441` na decisão 14 de `docs/decisoes/2026-11-29-decisoes-do-celo.md`, removendo apenas pontuação/espaços. Apenas dígitos, sem inserir um 9 nem adivinhar outro número. README mantém a ressalva dos oito dígitos após o DDD e a confirmação do destino antes do lançamento.
- Nenhum outro dado pessoal, credencial ou conteúdo HTML novo identificado na revisão dos três arquivos. As mudanças documentais separam o WhatsApp do site dos dados por loja ainda pendentes. Varredura por padrões comuns de segredos no patch do único commit exclusivo e no build completo: zero correspondências. A varredura conta achados sem imprimir possíveis valores; não prova ausência de qualquer segredo possível.
- Nenhum domínio externo novo: URLs nas linhas modificadas são documentação de `wa.me` e a referência Google Maps já existente. O número não é URL executável nem contém markup. Não há mudança de CSP, script, fonte, asset ou dependência/lock neste PR.
- `npm ci --ignore-scripts --no-audit`: sucesso. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: sucesso, uma página gerada. `npm audit --json`: zero vulnerabilidades conhecidas.
- Inspeção de `dist/index.html`: dois links `https://wa.me/558186857441?text=Ol%C3%A1%2C%20vim%20pelo%20site.`, ambos com o número correto e mensagem estática sem dado de visitante. Nenhum link foi aberto e nenhuma mensagem foi enviada.

## [INFORMATIVA] Preencher o campo já ativa os componentes existentes

Onde: `src/components/whatsapp.ts`, `src/components/WhatsAppAction.astro`, `src/pages/index.astro` e HTML gerado neste head.
Risco: a premissa de que nenhum componente usa o número não corresponde ao código atual; o merge passa a exibir chamadas para o número, antes do futuro PR da #16. Se o destino não for a AVAM, um visitante pode contatar outra conta. A titularidade do número não é demonstrada pela correspondência textual com a decisão.
Evidência: `whatsapp.ts` importa o dado e retorna URL quando number não é null; o build gera dois links wa.me para o número informado pelo Celo.
Correção proposta/dono: Orquestrador considera essa ativação no planejamento do merge; Frontend/QA, na #16, conferem com o Celo que o destino é a conta correta antes do lançamento. Se a intenção for manter o botão inativo até a #16, coordenar isso antes do merge. Não corrigir ou completar os dígitos sem confirmação do Celo. Informativo porque o número foi explicitamente fornecido para o site e esta auditoria não encontrou divergência do valor autorizado.

## Limites e arquivos locais

Veredito cobre fidelidade do dado, diff e build; não confirma existência, titularidade nem capacidade de receber mensagens no WhatsApp. Não houve acesso a produção, abertura de conversa, envio de dados ou revisão de CSP do mapa. Componentes só foram lidos para identificar o efeito concreto da mudança, sem alteração de código.

Ficaram no disco: worktree própria `wt-gate49` com node_modules/dist e verificador local `audit49.mjs` na pasta do agente. Somente este relatório foi versionado.

HANDOFF | Para: Orquestrador | Status: APROVADO | Entregue: número fiel à decisão 14; build e audit passaram; 0 críticos, 0 altos, 0 médios, 0 baixos, 1 informativo | PR: gate #49; relatório nesta branch | Pendências: a alteração já ativa dois links; confirmar conta de destino antes do lançamento, na #16 | Preciso de: nada para concluir este gate
