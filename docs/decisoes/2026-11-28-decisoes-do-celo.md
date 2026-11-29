# Decisões do Celo: 28/11/2026

Registradas pelo Orquestrador a partir do chat com o Celo.

| # | Decisão | Impacto |
|---|---|---|
| 1 | O Celo não aprova PR um a um. PR APROVADO nos gates SEO, Security e QA vai para `main` pelo Orquestrador. PR só de documentação vai para `main` sem gate de QA. | Substitui o passo "merge só depois do aprovado do Celo" de `docs/agentes/`. `main` é a produção. |
| 2 | Hospedagem na conta Vercel do próprio Celo, sem conta nova. | Issue #3. Upgrade de plano ou cartão: só com o Celo. |
| 3 | Sem formulário de contato. Todo contato vai para o WhatsApp. | Issue #17 cancelada. Issue #16 sem formulário. Os requisitos de formulário em `docs/security/REQUISITOS.md` não se aplicam. |
| 4 | Mapa do Google dentro do site. | Issue #14: iframe carregado só depois do clique, com botão "Como chegar" sempre visível (`docs/security/REQUISITOS.md`). |
| 5 | CNPJ exibido no rodapé: 02.860.894/0001-15. | Razão social segundo diretório público: Imperatriz Diamond Vision Ltda (`PENDENTE` de confirmação do Celo). |
| 6 | Unidades ativas: Av. Manoel Borba, 33; R. Dom Bôsco, 859; R. Imperatriz Tereza Cristina, 134, loja 2 (todas no Boa Vista). A da R. Joaquim Nabuco não entra. | `src/data/` (#6), SEO e JSON-LD. |
| 7 | Marcas: Ray-Ban, Zeiss, Oakley, Varilux/Essilor, Hoya/Transitions; há outras ainda não listadas. | Issue #13. |
| 8 | WhatsApp do site: por enquanto, máscara (placeholder) claramente marcada `PENDENTE`; o número real entra depois. | Issues #10, #14, #16. Nenhum número inventado. |
| 9 | Marcas com os logos oficiais. O Celo assume a autorização de uso junto aos fornecedores. | Issue #13: logos em arquivo próprio em `public/img/` (sem hotlink), versão oficial da marca, sem alterar cores ou proporções. |
| 10 | Vercel fica no plano Hobby por enquanto. O Celo assume o risco: a política da Vercel limita o Hobby a uso pessoal e não comercial. | Nenhum agente faz upgrade nem cadastra cartão. Rever antes do lançamento. |
| 11 | Proteção dos previews da Vercel (Vercel Authentication) desligada, para QA e Security testarem. | Previews públicos, com noindex padrão da Vercel. |

Ação técnica do Orquestrador: `main` protegida (merge só por PR, sem push direto nem force push, inclusive para admin).
