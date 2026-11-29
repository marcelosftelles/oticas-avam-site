# Backlog: site Óticas AVAM

Proposto pelo Orquestrador e **aprovado pelo Celo em 28/11/2026**. Concluídas: #5, #7. Em andamento: #2 (gate QA), #3 (Backend).

Cada item é uma issue no GitHub com objetivo, critério de aceite, dependências e o que fica fora do escopo. O rótulo `aguardando-celo` marca as issues que dependem de decisão ou dado do Celo.

## Fases

| Fase | Issue | Dono | Tarefa | Depende de |
|---|---|---|---|---|
| 0. Base | #2 | backend | Iniciar projeto Astro (saída estática) + Tailwind CSS | nada |
| 0. Base | #3 | backend | Configurar Vercel com preview por PR (sem produção) | #2, conta Vercel |
| 0. Base | #4 | qa | Pipeline de CI: Playwright, axe e Lighthouse CI | #2 |
| 0. Base | #5 | security | Requisitos de segurança e LGPD do site | nada |
| 1. Dados e SEO | #6 | seo | Dados da empresa em `src/data/` | confirmações do Celo |
| 1. Dados e SEO | #7 | seo | Palavras-chave locais e mapa de títulos e meta | unidades confirmadas |
| 1. Dados e SEO | #8 | seo | Textos: Sobre, Serviços, FAQ, Contato | #7, conteúdo do Celo |
| 1. Dados e SEO | #9 | seo | Componentes de SEO: meta, Open Graph, JSON-LD, sitemap, robots | #2, #6 |
| 2. Visual | #10 | frontend | Direção visual, layout base, cabeçalho e rodapé (**Celo aprova no preview**) | #2, #3 |
| 3. Seções | #11 | frontend | Hero com carrossel | #10, fotos e promoções |
| 3. Seções | #12 | frontend | Sobre a AVAM e Serviços | #10, #8 |
| 3. Seções | #13 | frontend | Marcas com que trabalhamos | #10, #6 |
| 3. Seções | #14 | frontend | Nossas lojas com mapa e Como chegar | #10, #6, #5 |
| 3. Seções | #15 | frontend | Avaliações e FAQ | #10, #8 |
| 3. Seções | #16 | frontend | Contato e botão flutuante de WhatsApp (sem formulário) | #10 |
| ~~3. Seções~~ | ~~#17~~ | ~~backend~~ | ~~Função serverless do formulário~~: **cancelada**, o site não terá formulário | — |

Decisões do Celo que mudaram o backlog: `docs/decisoes/2026-11-28-decisoes-do-celo.md`.

## Ordem de distribuição proposta

1. #2 (Backend) e, em paralelo, #5 (Security) e #7 (SEO), que não tocam os mesmos arquivos.
2. #3 (Backend) assim que o Celo decidir a conta Vercel. Depois #4 (QA).
3. #6 e #9 (SEO) quando os dados das unidades forem confirmados.
4. #10 (Frontend): o Celo aprova a direção visual no preview antes de seguir.
5. Seções #11 a #17, uma por PR, cada uma passando pelos gates SEO, Security e QA.

## Fora do backlog do site (ação do Celo)

- Corrigir e completar as fichas da AVAM no Perfil da Empresa no Google (endereço, telefone, horário, fotos). É o que mais pesa na busca local e não depende do site.
