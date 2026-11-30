# Decisões do Celo: 29/11/2026

Registradas pelo Orquestrador a partir do chat com o Celo. Continua a numeração de `2026-11-28-decisoes-do-celo.md`.

| # | Decisão | Impacto |
|---|---|---|
| 12 | Merge do PR #34 em `main` antes do domínio oficial. Produção fica pública em `*.vercel.app`, com `noindex, nofollow`. | Lançamento indexável só com domínio, conteúdo real e liberação do Celo. |
| 13 | Domínio oficial ainda não definido. | `site` do Astro, canonical, 301, `robots.txt` e sitemap continuam `PENDENTE` (#9). |
| 14 | WhatsApp do site: +55 81 8685-7441. | `src/data/` (#6), #16. Número com 8 dígitos após o DDD, conferir que o link `wa.me` abre a conversa certa. |
| 15 | Feed automático do Instagram @oticasavam pela API oficial da Meta. | Issue #47. Exceção à proibição de feed em `docs/security/REQUISITOS.md` §2: só no build ou no servidor, imagens no próprio site, nenhum script da Meta na página, token em variável de ambiente. O Celo cria a conta profissional e o app na Meta. |
| 16 | Prioridade: marcas com logos (#13), lojas com mapa (#14), botão flutuante e chamadas de WhatsApp (#16), Instagram (#47). | Distribuídas em 29/11/2026. |
| 17 | Hoya e Transitions são duas marcas distintas com que a AVAM trabalha. | `brands.confirmed` em `src/data/` passa a listar "Hoya" e "Transitions" separadas (#6); a seção Marcas (#13, PR #57) mostra os dois logos. |
| 18 | Razão social confirmada: Imperatriz Diamond Vision Ltda (CNPJ 02.860.894/0001-15). | Fecha o `PENDENTE` da decisão 5. Rodapé e política de privacidade (#63). |
| 19 | Canal do titular (LGPD) é o WhatsApp do site, +55 81 8685-7441. O Celo pediu para não complicar, e o Orquestrador escolheu o canal que já existe. | #63. Sem e-mail novo. |
| 20 | Sem trabalho de LGPD por enquanto ("esquece isso de lgpd"). | Página /privacidade (#63, PR #67) pausada como rascunho, sem merge. Achados LGPD não são levados ao Celo nem bloqueiam outros PRs; ficam registrados na #63 para retomada. Gates de segurança técnica seguem normais. |
| 21 | Continuar o trabalho sem publicar na Vercel por enquanto. | Backend desliga os deploys automáticos (produção e prévia) via `vercel.json`. Produção fica em `d314158` até o Celo pedir para publicar. Gates seguem SEO > Security > QA, com QA no build local. Nenhum merge em `main` até o desligamento estar em `main`. |
| 22 | Mapas carregam sem clique, ao rolar até Lojas; botão flutuante de WhatsApp no lugar da faixa; menos CTAs principais de WhatsApp (flutuante, hero e Contato). | Substitui o "mapa só após clique" da decisão 4. Nada do Google na primeira dobra (PR #75). #16 no PR #74. |
| 23 | A unidade da R. Imperatriz Tereza Cristina, 134 fechou. Unidades ativas: Av. Manoel Borba, 33 e R. Dom Bôsco, 859. | Revisa a decisão 6. SEO tira a unidade de `src/data` e da copy; Frontend tira o mapa. |
| 24 | Sem API do Instagram. Seção estática com print do perfil mesclado ao vermelho, glifo do Instagram e link para o perfil. | Substitui a decisão 15. Integração removida no PR #72. |
| 25 | Avaliações do Google: seleção fixa de avaliações reais coletadas manualmente (5 de 5 estrelas da Manoel Borba), sem API. | Políticas da Places API proíbem guardar o que ela devolve (PR #73 fechado). Dados no PR #76; avatar com iniciais; sem JSON-LD de Review. |
| 26 | (30/11) Quatro lojas ativas, todas na Boa Vista: Av. Manoel Borba, 23; Av. Manoel Borba, 33; Av. Manoel Borba, 71; R. Dom Bosco, 859. WhatsApp de cada loja e telefone do SAC (81) 3126-1802 conforme `materiais/informacoes-da-otica.txt`. | Revisa a decisão 23. SEO atualiza `src/data` (lojas, WhatsApp por loja, SAC) e a copy; Frontend mostra as 4 lojas com o WhatsApp de cada uma. O WhatsApp geral do site segue a decisão 30. |
| 27 | (30/11) O bairro é tratado no feminino: "na Boa Vista". | SEO troca "no Boa Vista" por "na Boa Vista" na copy, nos metadados e nos dados. |
| 28 | (30/11) Lista completa de marcas de armações e de lentes em `materiais/informacoes-da-otica.txt`. O Celo declara que a AVAM tem autorização para usar logos e criativos dessas marcas. | SEO confere a grafia oficial de cada marca e passa a lista para `src/data`. Logos e criativos só de fontes oficiais das marcas, com a origem registrada. Nomes que não forem confirmados ficam `PENDENTE`. |

| 29 | (30/11) Transitions continua no site, junto com a lista nova de marcas. | Mantém a decisão 17. SEO mantém Transitions em `src/data`. |
| 30 | (30/11) Botão flutuante e chamadas gerais de WhatsApp (topo e Contato) abrem uma escolha entre as 4 lojas, e a pessoa decide com qual loja falar. Na seção Lojas, cada loja tem o seu botão. | Revisa a decisão 14 para as chamadas gerais. Frontend implementa a escolha acessível (teclado, leitor de tela, fecha com Esc) sem script de terceiros; dados do SEO. |
