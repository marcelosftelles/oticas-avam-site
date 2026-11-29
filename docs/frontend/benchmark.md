# Benchmark de sites de óticas

Issue #24. Autor: Frontend. Base para a direção visual (#10).

Este documento só descreve padrões de uso e estrutura. Não há prints, imagens, textos, logos ou layouts de terceiros no repositório. Toda ideia aplicada à AVAM deve ser redesenhada com o logo, as cores e as fotos próprias da loja.

## 1. Como foi feito

- Data da coleta: 28/11/2026. Os sites estavam em campanha de Black Friday, o que muda os destaques das home.
- Navegador de desktop (viewport 1905 × 926), primeira visita, sem cache. Li o texto, a estrutura HTML (títulos, links, iframes, scripts) e a lista de requisições que a própria página registra.
- Os números de requisições e de domínios de terceiros são **indicativos**: variam a cada carga, e a contagem de "terceiros" é aproximada (domínios diferentes do principal, incluindo CDNs do próprio fornecedor de e-commerce).
- **Não medi**: Lighthouse nem LCP dos sites de terceiros, nem a experiência em celular (não emulei tela pequena). Onde falo de celular, é só o que a marcação indica (botão fixo, menu, tamanho de toque), e está marcado como indício.
- **Lacunas**: não consegui analisar uma ótica independente de bairro. O site da Óticas Wanny deu erro de certificado, o da Fotótica e o da Occhiali não resolveram o domínio, o da Eye Emporium deu erro de SSL e a página da Zeiss Vision Care Brasil que testei retornou 404. A busca por óticas independentes no Boa Vista só devolveu diretórios (Guia Telefone, Telelistas, Apontador), sem site próprio confirmado. Fica como sugestão ao Celo: indicar 2 ou 3 óticas locais de que ele goste, para eu olhar numa segunda rodada.
- Quase todos os sites da amostra **vendem online**. A AVAM não vende, então aproveito a estrutura e a comunicação, não o catálogo.

## 2. Amostra (10 sites)

| # | Site | Tipo |
|---|---|---|
| 1 | [Óticas Diniz](https://www.oticasdiniz.com.br) | Rede nacional, e-commerce |
| 2 | [Óticas Carol](https://www.oticascarol.com.br/brasil) | Rede nacional, e-commerce |
| 3 | [Óticas Paris](https://www.oticasparis.com.br) | Rede regional, e-commerce |
| 4 | [Chilli Beans](https://loja.chillibeans.com.br) | Rede de marca própria |
| 5 | [Lenscope](https://lenscope.com.br) | Ótica online (lentes) |
| 6 | [Specsavers UK](https://www.specsavers.co.uk) | Rede internacional, foco em consulta e loja |
| 7 | [Fielmann](https://www.fielmann.de) | Rede internacional (Alemanha) |
| 8 | [Warby Parker](https://www.warbyparker.com) | Marca direta ao consumidor (EUA) |
| 9 | [Ray-Ban Brasil](https://www.ray-ban.com/brazil) | Site de marca |
| 10 | [Oakley Brasil](https://www.oakley.com/pt-br) | Site de marca |

### Números lado a lado (indicativos)

| Site | `<h1>` | Requisições | Domínios de terceiros | Imagens sem `width`/`height` | Botão WhatsApp fixo | Banner de cookies |
|---|---|---|---|---|---|---|
| Diniz | nenhum | 32 | 8 | 110 de 119 | sim | não vi |
| Carol | 1 (genérico) | 140 | 7 | 83 de 84 | não | sim |
| Paris | nenhum | 250 | 34 | 93 de 95 | sim | sim, cobre a 1ª tela |
| Chilli Beans | 1 (só o nome) | 152 | 32 | 21 de 94 | não | sim |
| Lenscope | 6 (vários) | 110 | 28 | 52 de 53 | sim | não vi |
| Specsavers | 1 | 116 | 4 | 32 de 34 | não | sim |
| Fielmann | 1 | 242 | 10 | 20 de 39 | não | sim |
| Warby Parker | 1 | 154 | 10 | 8 de 77 | não | não vi |
| Ray-Ban | nenhum | 57 | 7 | 3 de 3 | não | não vi |
| Oakley | 1 | 145 | 22 | 121 de 122 | não | sim |

Leitura: nenhum site tem menos de 30 requisições, quase todos carregam rastreadores e a maioria não declara dimensões das imagens (risco de layout shift). A AVAM pode ficar muito abaixo disso (ver seção 4).

## 3. Análise por site

### 3.1 Óticas Diniz

- **Funciona bem**
  - Menu organizado por categoria e **por marca**, com atalho "Todas as marcas".
  - Seções "Marcas Exclusivas" e "Explore por Marcas": a vitrine de marcas é central.
  - Botão de WhatsApp fixo.
  - Dados estruturados de lista de produtos na home.
- **Evitar**
  - Sem `<h1>` na home; título da página é "Loja Online Oficial", que não diz nada da ótica de bairro.
  - Cerca de 110 imagens sem dimensões declaradas.
  - Tags de vários terceiros no HTML (Google Tag Manager, Meta, TikTok, Bing, Clarity, entre outros) e scripts de pop-up de captura de contato (RD Station).
- **Para a AVAM**: marca como entrada de navegação; WhatsApp fixo; um `<h1>` que diga quem é e onde fica.

### 3.2 Óticas Carol

- **Funciona bem**
  - "Encontre uma Carol" é o **primeiro item do cabeçalho**: localizar a loja tem prioridade.
  - Banner de cookies com "Recusar" ao lado de "Aceitar todos".
  - Navegação por formato de armação (gatinho, redondo, piloto, retangular).
- **Evitar**
  - `<h1>` genérico ("Confira as novidades da Carol"), que não ajuda busca nem usuário.
  - O HTML traz vários controles de janelas modais (fechar, OK, continuar comprando) além do aviso de cookies.
  - Cerca de 83 imagens sem dimensões; sem WhatsApp na home.
- **Para a AVAM**: "Nossas lojas" e "Como chegar" no cabeçalho, visíveis em todas as páginas.

### 3.3 Óticas Paris

- **Funciona bem**
  - Ordem das seções da home: Novidades, Mais vendidos, **Depoimentos**, **Nossas lojas**, **As marcas que você ama**, blog de lentes. É quase o roteiro da landing da AVAM.
  - Blog com conteúdo educativo sobre lentes (antirreflexo, fotossensíveis, multifocais).
  - Botão de WhatsApp fixo; opção "Compre e retire na loja".
- **Evitar**
  - Sem `<h1>`; a pergunta de cookies é a primeira coisa que aparece.
  - Cerca de 250 requisições e 34 domínios de terceiros (mapas de calor, testes A/B, píxeis).
  - A URL `/lojas` que testei caiu numa busca de produtos ("resultado de busca para lojas"), não numa página de unidades. Loja precisa de endereço próprio, com conteúdo.
- **Para a AVAM**: a ordem de seções; títulos de perguntas de lentes como base do FAQ (escritos pelo SEO, não copiados).

### 3.4 Chilli Beans

- **Funciona bem**
  - Link "acessibilidade" no topo da página, antes da navegação.
  - Seção de destaque com título curto ("Novos modelos") e poucos elementos de texto na home (cerca de 3,3 mil caracteres).
- **Evitar**
  - `<h1>` só com o nome da marca, sem proposta de valor.
  - Cerca de 152 requisições, 32 domínios; aviso de cookies sobre a primeira tela.
  - Seletor de país e "Meus pedidos" ocupam o cabeçalho: ruído para quem só quer achar a loja.
- **Para a AVAM**: um link de acessibilidade/pular para o conteúdo logo no início; cabeçalho enxuto.

### 3.5 Lenscope

- **Funciona bem**
  - Linguagem direta de benefício ("lentes mais finas e discretas", "zero risco").
  - Jornada em passos curtos descrita na meta (escolher lentes, buscar armação, montar, entregar).
  - Navegação por necessidade ("Tenho até 4 graus", "Tenho mais de 4 graus", "Preciso de multifocais").
  - Prova social com números concretos (anos de mercado, clientes) e depoimentos; seção de dúvidas frequentes.
  - Botão de WhatsApp fixo.
- **Evitar**
  - Seis `<h1>` na mesma página.
  - Atributo `lang="br"` (inválido, o correto é `pt-BR`).
  - Fontes externas (Google Fonts, Typekit) e cerca de 28 terceiros (Meta, Pinterest, TikTok, Yandex, PostHog).
  - FAQ sem `<details>`: usa um componente próprio.
- **Para a AVAM**: serviços por necessidade, "como funciona" em passos e prova social com número só se o Celo fornecer e comprovar.

### 3.6 Specsavers UK

- **Funciona bem**
  - `<h1>` é a **ação** ("Book your appointment today") com 4 chamadas diretas logo abaixo: exame de vista, audição, lentes de contato, visita em casa.
  - "Find a store" fixo no cabeçalho; a página de unidades tem "usar minha localização".
  - "Skip to content" para teclado.
  - Dados estruturados de Organization, WebPage e WebSite; só 4 domínios de terceiros, o melhor da amostra.
- **Evitar**
  - A página de lojas usa a API de mapas do Google (chave e script no cliente). Não permitido pelo `docs/security/REQUISITOS.md`.
  - Consentimento de cookies que cobre a página.
- **Para a AVAM**: hero orientado a ação, com 2 ou 3 chamadas curtas.

### 3.7 Fielmann

- **Funciona bem**
  - `<h1>` com marca e promessa ("Deine Brille: Fielmann. Dein Optiker – online und vor Ort.").
  - Bloco de **serviços pós-venda** ("Egal, was kommt: wir sind für dich da") e garantias citadas já na descrição da página.
  - Destaque de serviço de saúde visual com preço claro.
- **Evitar**
  - Cerca de 185 scripts e 242 requisições; provador virtual por iframe de terceiro; cupom de 10% em troca de e-mail.
- **Para a AVAM**: um bloco "o que fazemos por você depois da compra" (ajustes, limpeza, garantia), **só com o que a loja realmente oferece**.

### 3.8 Warby Parker

- **Funciona bem**
  - Faixa de confiança curta e objetiva logo na primeira dobra (frete, devolução, convênios aceitos).
  - "Skip to main content" e `<h1>` único.
  - Quase todas as imagens têm dimensões declaradas (8 de 77 sem).
  - Chamada para marcar exame de vista.
- **Evitar**
  - Chat de terceiros, proteção anti-bot, scripts de ofuscação (jscrambler, DataDome); cerca de 154 requisições.
  - Quiz de estilo e login como foco do cabeçalho.
- **Para a AVAM**: faixa de confiança com 3 itens verdadeiros; boa prática de imagens com `width` e `height`.

### 3.9 Ray-Ban Brasil

- **Funciona bem**: carrossel como vitrine de coleção e título de página forte para marca.
- **Evitar**
  - A campanha no título da página ("Black Friday 2026 até 50% de desconto") torna a meta efêmera.
  - Sem `<h1>` na home que carreguei; chat e pop-up de terceiros.
- **Para a AVAM**: promoção fica **no slide** (texto no HTML, trocável), nunca no `<title>` nem no `<h1>`.

### 3.10 Oakley Brasil

- **Funciona bem**: `<h1>` descritivo ("Loja oficial Oakley: óculos de sol, de proteção e vestuário"); tom visual forte e coerente.
- **Evitar**
  - Cerca de 145 requisições e 22 terceiros.
  - Dimensões de imagem ausentes em quase todas (121 de 122) e 49 imagens sem `alt`.
- **Para a AVAM**: exemplo do que não fazer em imagens e acessibilidade.

## 4. Síntese: ideias aplicáveis à AVAM, em ordem de prioridade

Legenda de impacto: **Perf** = efeito em performance (meta do Orquestrador: Lighthouse mobile ≥ 90, LCP < 2,5 s, CLS < 0,1); **A11y** = efeito em acessibilidade (meta ≥ 95, WCAG AA).

### Prioridade alta (define a direção visual e o lançamento)

| # | Ideia | Visto em | Seção | Issue | Perf | A11y |
|---|---|---|---|---|---|---|
| 1 | `<h1>` com quem somos e onde estamos (ótica, Boa Vista, Recife) e 2 chamadas diretas abaixo: **Falar no WhatsApp** e **Como chegar**. Texto de busca local vem do SEO | Specsavers, Fielmann | Hero | #11, #7 | Neutro (texto, sem imagem extra). Ajuda o LCP se o `<h1>` for o maior elemento | Um único `<h1>`; chamadas com texto claro |
| 2 | Botão de WhatsApp fixo no celular e no desktop, link `wa.me` com mensagem genérica e nome acessível. Contornar rodapé e não cobrir conteúdo | Diniz, Paris, Lenscope | Contato / layout global | #16 | Quase zero (só um link e CSS) | Alvo ≥ 44 px, contraste, foco visível, `aria-label` |
| 3 | "Nossas lojas" e "Como chegar" no cabeçalho, sempre visíveis | Carol, Specsavers | Cabeçalho | #10, #14 | Zero | Navegação consistente, âncora com foco |
| 4 | Um card por loja (3 unidades), com endereço, horário e telefone, botão **Como chegar** (Google Maps em nova aba) e botão de WhatsApp. Telefone e horário `PENDENTE` até o Celo confirmar | Paris (seção), Specsavers (lojas) | Nossas lojas | #14, #6 | Zero | Dados em texto e `tel:`; cada card com título próprio |
| 5 | Mapa **sob demanda**: botão "Ver mapa" cria o iframe só depois do clique; antes disso, imagem estática ou nada | Specsavers (usa API, evitar) | Nossas lojas | #14 | Alto ganho: nenhuma requisição ao Google antes do clique | Iframe com `title`; o botão "Como chegar" funciona sem o mapa |
| 6 | Grade de marcas em SVG ou texto, com o nome no `alt`, e linha "e outras marcas" (decisão do Celo: Ray-Ban, Zeiss, Oakley, Varilux/Essilor, Hoya/Transitions). Marcas como entrada de confiança, também no menu | Diniz, Paris | Marcas | #13 | SVG leve, sem lazy fora de contexto | `alt` com o nome da marca |
| 7 | Todas as imagens com `width` e `height`; componente de imagem único no layout base | Warby (bom); Oakley, Diniz, Carol (ruim) | Layout / todas | #10 | CLS ≈ 0 | Menos reflow para quem usa leitor de tela |
| 8 | Link "pular para o conteúdo" e `lang="pt-BR"` no layout | Specsavers, Warby; Lenscope erra o `lang` | Layout | #10 | Zero | Sim, direto |
| 9 | Promoção entra como **slide** com texto no HTML; `<title>` e `<h1>` ficam estáveis | Ray-Ban (evitar) | Hero | #11 | Neutro | Texto real, não imagem com texto |

### Prioridade média (completa a página)

| # | Ideia | Visto em | Seção | Issue | Perf | A11y |
|---|---|---|---|---|---|---|
| 10 | Serviços **por necessidade** ("Óculos de grau", "Óculos de sol", "Lentes de contato", "Multifocais", "Ajustes") somente do que a AVAM faz, textos do SEO | Lenscope, Specsavers | Serviços | #12, #8 | Zero | Cartões com títulos de nível correto |
| 11 | "Como funciona" em 3 passos (falar no WhatsApp, passar na loja, retirar). Confirmar o processo real com o Celo | Lenscope | Serviços ou Sobre | #12 | Zero | Lista ordenada (`<ol>`) |
| 12 | Faixa de confiança com 3 itens **verdadeiros** abaixo do hero (ex.: 3 lojas no Boa Vista; formas de pagamento e convênios, se existirem). Tudo `PENDENTE` até fonte do Celo | Warby | Hero / Sobre | #11, #12 | Zero | Texto simples, contraste AA |
| 13 | Avaliações reais do Google em texto estático, com nota, data de consulta e link "Ver todas no Google". Sem widget | Paris (Depoimentos), Lenscope | Avaliações | #15 | Zero (sem script) | Citação semântica (`<blockquote>`, `<cite>`) |
| 14 | FAQ com `<details>` e `<summary>`, perguntas sobre lentes, prazo, receita, pagamento. A exibição de FAQ como resultado enriquecido no Google tem regras próprias: confirmar na documentação oficial antes de prometer ganho | Lenscope (dúvidas), Paris (conteúdo de lentes) | FAQ | #15, #9 | Zero (HTML nativo, sem JS) | Teclado nativo, sem ARIA extra |
| 15 | Bloco "depois da compra" (ajuste, limpeza, garantia) apenas com o que a AVAM confirmar | Fielmann | Serviços | #12 | Zero | Texto |
| 16 | Rodapé com CNPJ, 3 endereços, Instagram e TikTok, e link para a política de privacidade | Todos | Rodapé | #10 | Zero | Landmark `<footer>` |
| 17 | Carrossel com no máximo 3 slides: (1) estático com `<h1>`, (2) promoção, (3) lojas. Pausa visível, teclado, `prefers-reduced-motion`; anima só `transform` e `opacity` | Fielmann, Ray-Ban, Specsavers | Hero | #11 | Só o 1º slide pesa; demais lazy | Conforme `docs/agentes/FRONTEND.md` |

### Prioridade de apoio (decisões de estilo para #10)

| # | Ideia | Observação |
|---|---|---|
| 18 | **Sem banner de cookies**: a maioria da amostra abre com aviso, janela ou pergunta de consentimento sobre a primeira tela. A AVAM, sem script de terceiros nem cookie, entra limpa. Depende do Security confirmar que não há cookie | Diferença competitiva e ganho de LCP |
| 19 | **Orçamento de peso proposto**: a amostra tem de 32 a 250 requisições e de 4 a 34 domínios de terceiros. Proposta para o QA validar: 0 domínio de terceiro antes de qualquer clique; mapa e WhatsApp são links | A definir com o QA em `lighthouserc` |
| 20 | **Fotos reais** das 3 lojas e da equipe no hero e em Sobre, em vez de fotos de produto em fundo branco como os e-commerces. Ainda não há fotos em `materiais/`: peço ao Celo | Diferenciação de ótica local |
| 21 | **Marcas como texto ou SVG**: confirmar com o Celo se há autorização para usar os logos das marcas. Se não, usar apenas o nome em texto | Risco de uso indevido de marca registrada: decisão do Celo |
| 22 | Tom: confiável, próxima, moderna (proposta inicial; a direção final vai em `docs/design/direcao-visual.md`). Vermelho do logo como acento e muito espaço em branco; tipografia legível; sem grade de produtos | Alinha com `materiais/logo-avam.png` |

## 5. Ideias descartadas

| Ideia | Visto em | Motivo |
|---|---|---|
| Venda online, carrinho, filtros de catálogo, "Meus pedidos", login | Diniz, Carol, Paris, Chilli Beans, Warby, Ray-Ban, Oakley | A AVAM não vende online |
| Agendamento de exame por formulário ou sistema | Specsavers, Warby | Decisão 3 do Celo: sem formulário. Alternativa: botão que abre o WhatsApp com a mensagem "Quero agendar um exame" |
| Provador virtual com câmera | Fielmann | Script e iframe de terceiro; a Permissions-Policy nega câmera |
| Localizador com geolocalização e API de mapas no cliente | Specsavers | Chave de API no front e geolocalização negada (`docs/security/REQUISITOS.md`). Alternativa: cards estáticos e "Como chegar" |
| Chat e atendimento por widget de terceiros | Ray-Ban, Warby | Regra 6 do Security: sem chat de terceiros. Alternativa: WhatsApp |
| Pop-up de captura de e-mail, newsletter com desconto, cadastro | Fielmann, Carol, Diniz | Exige formulário, terceiro e tratamento de dados (LGPD) |
| Analytics, mapas de calor, Meta/TikTok pixel, Tag Manager, testes A/B | Quase todos | Nenhum script de terceiros no lançamento |
| Google Fonts, Typekit ou CDN de fontes | Lenscope, Chilli Beans | Fontes só self hosted |
| Widget de avaliações e feed de Instagram embutido | Paris, Lenscope | Regra de Security; só texto estático com fonte |
| Banner de cookies | Carol, Paris, Specsavers, Fielmann, Oakley | Desnecessário sem cookies; manter só se o Security exigir |
| Quiz de estilo | Warby | JS pesado e fora do escopo |
| Seletor de país, lojas por país | Chilli Beans | Não se aplica: 3 lojas, uma cidade |
| Blog | Paris | Fora do backlog do lançamento. Sugestão de fase 2 para o SEO, em conversa com o Celo |
| Vários `<h1>` e título de página com promoção | Lenscope, Ray-Ban | Prejudica SEO e leitores de tela |

## 6. Dependências e perguntas para o Orquestrador e o Celo

1. Fotos reais das lojas, da fachada e da equipe (nada em `materiais/` além do logo).
2. Autorização para usar logos de marcas (Ray-Ban, Zeiss, Oakley, Varilux/Essilor, Hoya/Transitions), ou usar só texto.
3. Dados `PENDENTE` para a faixa de confiança e os cards: horários, telefones, formas de pagamento, convênios, tempo de mercado, serviços oferecidos.
4. Número de WhatsApp (por loja ou único) e texto da mensagem inicial.
5. Duas ou três óticas locais ou nacionais que o Celo admira, para uma segunda rodada.
6. Security: confirmar que o site, sem scripts de terceiros, não grava cookie (para dispensar banner).
7. QA: validar o orçamento de peso proposto no item 19.
