# Requisitos de segurança e LGPD: site Óticas AVAM

Issue #5. Autor: Security. Valem para todo PR de Frontend, Backend e SEO.

Contexto: site institucional estático (Astro + Tailwind) na Vercel, com uma função serverless para o formulário de contato (#17). Sem login, sem banco de dados, sem venda online. Terá mapa das lojas, avaliações do Google, botão de WhatsApp e formulário que envia e-mail.

Documentos relacionados:

- `headers.md`: cabeçalhos HTTP e CSP (para o Backend)
- `CHECKLIST-GATE.md`: o que o Security verifica em cada PR
- `riscos-aceitos.md`: riscos altos aceitos pelo Celo, por escrito

Palavras usadas: **DEVE** é obrigatório (descumprir é achado ALTO ou CRÍTICO); **DEVERIA** é recomendado (descumprir é achado MÉDIO ou BAIXO).

---

## 1. Cabeçalhos HTTP

Especificação completa em `headers.md`. Resumo:

| Cabeçalho | Valor |
|---|---|
| CSP | `default-src 'self'`, scripts só com `'self'` e hashes, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` |
| HSTS | `max-age=63072000; includeSubDomains` (sem `preload` até o domínio ser confirmado) |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | nega câmera, microfone, localização, pagamento, USB, sensores e `browsing-topics` |
| frame-ancestors | `'none'` (no cabeçalho, porque a meta tag não aceita essa diretiva) + `X-Frame-Options: DENY` |

## 2. Scripts, embeds e recursos de terceiros

### Regras gerais

1. Todo recurso de outro domínio (script, iframe, fonte, imagem, CSS) **DEVE** ter aprovação do Security no PR e, quando envolver conta, termo de uso ou envio de dados do visitante a terceiros, aprovação do Celo (regra 8).
2. Cada domínio aprovado **DEVE** entrar na CSP na diretiva mais estreita possível (ex.: só `frame-src`), nunca em `default-src` nem com curinga.
3. Script externo de versão fixa **DEVE** usar Subresource Integrity (`integrity` + `crossorigin="anonymous"`). Scripts que o fornecedor atualiza sem mudar a URL (Turnstile, por exemplo) não aceitam SRI; nesse caso a justificativa fica no PR.
4. Embeds pesados ou que gravam cookie (mapa, vídeo) **DEVEM** carregar só sob demanda: o visitante clica em "Carregar mapa" e só então o `<iframe>` é criado. Antes do clique, nenhuma requisição ao terceiro.
5. Fontes **DEVEM** ser servidas do próprio site (arquivos em `public/` ou pacote npm). Nada de Google Fonts ou outra CDN, para não enviar o IP do visitante a terceiros nem abrir a CSP.
6. Nenhum pixel de rastreamento, chat de terceiros, widget de redes sociais ou player embutido sem aprovação do Celo e do Security.
7. `<iframe>` de terceiro **DEVE** ter `title`, `loading="lazy"` e `referrerpolicy="strict-origin-when-cross-origin"`.

### Por recurso

| Recurso | Forma aceita | Forma não aceita | CSP | Aprovação |
|---|---|---|---|---|
| **Mapa das lojas** (#14) | **Preferida:** imagem estática própria (print ou ilustração em `public/img/`) + link "Como chegar" para `https://www.google.com/maps/...` em nova aba. **Aceita:** `<iframe>` do Google Maps Embed (`https://www.google.com/maps/embed?...`) carregado só após clique | Iframe carregado junto com a página; Maps JavaScript API; qualquer chave de API no front | Preferida: nada. Iframe: `frame-src https://www.google.com` | Security. Iframe: também Celo (envia dados do visitante ao Google) |
| **Avaliações do Google** (#15) | Texto estático em `src/data/`, com nota, quantidade e data da consulta, link "Ver todas no Google" para a ficha. Só avaliações reais, confirmadas pelo Celo, com o primeiro nome do autor ou sem nome | Widget de terceiros (Elfsight, Trustindex etc.), script que busca avaliações no navegador, avaliação inventada ou editada | Nada | Celo confirma o conteúdo. Se um dia usar a Places API: só no build ou no servidor, chave em variável de ambiente sem `PUBLIC_`, aprovação do Celo |
| **Analytics** | **No lançamento: nenhum.** Depois, só ferramenta sem cookie e sem identificador persistente (ex.: Vercel Web Analytics; confirmar na documentação oficial que não usa cookie antes de propor) | Google Analytics, Meta Pixel, Hotjar ou similar sem banner de consentimento (seção 4.5) | Domínio da ferramenta em `script-src` e `connect-src`, se não for servida do próprio domínio | Celo + Security |
| **WhatsApp** (#16) | Link `https://wa.me/55DDDNUMERO` com o número de `src/data/` confirmado pelo Celo. Texto pré-preenchido genérico ("Olá, vim pelo site") | Widget de chat de terceiros; número sem confirmação; dado pessoal do visitante no texto pré-preenchido | Nada | SEO/Celo confirmam o número |
| **Anti-bot do formulário** (#17) | Cloudflare Turnstile (conta nova: aprovação do Celo) | reCAPTCHA (mais rastreamento e cookie do Google) sem decisão do Celo | `script-src` e `frame-src https://challenges.cloudflare.com` | Celo (conta e termos) |
| **Redes sociais** | Link simples para Instagram e TikTok (`materiais/informacoes-da-otica.txt`) | Feed ou botão embutido | Nada | — |

## 3. Links

1. Todo `target="_blank"` **DEVE** ter `rel="noopener noreferrer"`.
2. Links externos **DEVEM** apontar só para domínios confirmados no repositório: redes da AVAM, `wa.me`, `www.google.com/maps`, ficha do Google confirmada pelo Celo. Nada de encurtador (bit.ly etc.) nem página de links de terceiros (beacons.ai) sem aprovação do Celo.
3. Todo link **DEVE** usar `https://`. `javascript:` é proibido.

## 4. Formulário de contato

### 4.1 Dados mínimos

| Campo | Obrigatório | Regra no servidor |
|---|---|---|
| Nome | sim | texto, 2 a 80 caracteres |
| Telefone/WhatsApp **ou** e-mail | pelo menos um | telefone: só dígitos após limpar, 10 ou 11 dígitos (com DDD); e-mail: até 254 caracteres, formato válido |
| Unidade de interesse | não | só valores da lista de unidades em `src/data/` (allowlist) |
| Mensagem | sim | 10 a 2000 caracteres |
| Ciência do aviso de privacidade | sim | caixa marcada pelo visitante (seção 4.4) |

Proibido pedir CPF, data de nascimento, endereço, receita, grau ou qualquer dado de saúde no formulário. Receita e grau são dados pessoais **sensíveis** (saúde) na LGPD; se o visitante precisar mandar, o aviso orienta a levar na loja ou enviar pelo WhatsApp da unidade.

### 4.2 Segurança da função serverless (dono: Backend)

1. **Validação no servidor (DEVE):** todas as regras da tabela acima, no servidor, independentemente da validação no navegador. Campo desconhecido é descartado.
2. **Método e formato (DEVE):** aceitar só `POST`; `Content-Type` `application/json` ou `application/x-www-form-urlencoded`; corpo até 10 KB (acima disso, `413`).
3. **Origem (DEVE):** rejeitar requisição cujo cabeçalho `Origin` não seja o domínio do site ou o preview do próprio projeto (lista de origens permitidas em variável de ambiente, sem curinga para todo `*.vercel.app`). Sem CORS aberto.
4. **Anti-spam (DEVE):**
   - campo honeypot invisível (escondido por CSS, `tabindex="-1"`, `autocomplete="off"`); preenchido = descartar em silêncio e responder como sucesso;
   - tempo mínimo de preenchimento (ex.: 3 s entre carregar e enviar);
   - verificação anti-bot no servidor (Turnstile, validado na API do provedor com a chave secreta), se aprovada pelo Celo.
5. **Limite por IP (DEVE):** no máximo 5 envios por IP a cada 10 minutos, com resposta `429`. Função serverless não guarda estado entre execuções, então o limite precisa de um serviço (regra de rate limit do firewall da Vercel, se o plano permitir, ou um armazenamento externo; confirmar na documentação e, se for conta nova, pedir aprovação do Celo). Se no lançamento não houver como, o Backend registra e o Celo decide em `riscos-aceitos.md`.
6. **Injeção de cabeçalho no e-mail (DEVE):**
   - destinatário, remetente e assunto fixos, vindos de variável de ambiente ou do código;
   - o e-mail do visitante vai só em `Reply-To`, depois de validado e sem `\r` ou `\n`;
   - remover `\r` e `\n` de qualquer valor do visitante que entre em cabeçalho (nome, unidade);
   - corpo em texto puro (`text/plain`). Se for HTML, escapar todo valor do visitante.
7. **Erros (DEVE):** resposta genérica ao visitante ("Não foi possível enviar. Tente pelo WhatsApp."), sem stack trace, nome de serviço, mensagem do provedor de e-mail ou detalhe de validação além do campo com problema.
8. **Logs (DEVE):** não registrar nome, telefone, e-mail, mensagem nem IP completo. Pode registrar data, código de resultado e motivo genérico (ex.: `honeypot`, `rate_limit`, `provider_error`).
9. **Segredos (DEVE):** chave do serviço de e-mail e do anti-bot só em variável de ambiente da Vercel, **nunca** com prefixo `PUBLIC_` e nunca no repositório. `.env.example` só com os nomes e valores fictícios.
10. **Sem armazenamento (DEVE):** a função não grava as mensagens em banco, arquivo ou planilha. O único destino é o e-mail da AVAM (#17, fora do escopo guardar em banco).

### 4.3 Retenção

- A mensagem vive só na caixa de e-mail que recebe o formulário (destino `PENDENTE`, decisão do Celo).
- Prazo proposto: apagar a mensagem até **12 meses** depois do último contato com o visitante, salvo se virar venda ou atendimento que exija guarda por outra obrigação. **`PENDENTE`: o Celo confirma o prazo**, e ele vai escrito na política de privacidade.
- Logs da Vercel e do provedor de e-mail seguem a retenção de cada serviço; por isso não devem conter dado pessoal (4.2, item 8).

### 4.4 Consentimento e aviso junto ao formulário

- Base legal proposta para responder ao contato: atendimento a pedido do próprio titular (LGPD, art. 7º, V). **`PENDENTE`: validação jurídica do Celo.** Se o Celo preferir consentimento (art. 7º, I), ele precisa ser livre, informado e inequívoco: caixa **desmarcada** por padrão, separada de qualquer outro aceite.
- Caixa obrigatória, desmarcada: "Li o [aviso de privacidade](/privacidade) e concordo com o uso dos meus dados para a AVAM responder este contato."
- Texto curto visível acima do botão Enviar: quem recebe os dados (Óticas AVAM), para quê (responder o contato), por quanto tempo (prazo da 4.3) e link para a política.
- **Marketing fora:** os dados do formulário não podem ser usados para promoção, lista de transmissão ou newsletter. Se o Celo quiser isso no futuro, é outra caixa, opcional e desmarcada, com base em consentimento.

### 4.5 Política de privacidade e cookies

Página `/privacidade`, linkada no rodapé de todas as páginas e no formulário, com:

1. **Controlador:** razão social e CNPJ responsáveis pelo site. **`PENDENTE`:** o inventário lista vários CNPJs ligados à AVAM; o Celo define qual responde pelo site.
2. **Canal do titular:** e-mail ou WhatsApp para pedidos de acesso, correção e exclusão (`PENDENTE`). A LGPD (art. 41) pede a indicação do encarregado; a ANPD dispensa agentes de pequeno porte dessa indicação, mas exige um canal de comunicação com o titular. **Confirmar o enquadramento com o Celo.**
3. **Dados coletados:** os campos da 4.1 e, tecnicamente, IP e dados do navegador processados pela hospedagem.
4. **Finalidade e base legal** (4.4).
5. **Compartilhamento (operadores):** hospedagem (Vercel), provedor de e-mail (`PENDENTE`), anti-bot (Cloudflare, se aprovado), Google (só se o mapa embutido for usado e o visitante clicar).
6. **Transferência internacional:** a Vercel e os provedores citados processam dados fora do Brasil; informar (LGPD, art. 33).
7. **Retenção** (4.3).
8. **Direitos do titular** (LGPD, art. 18) e como exercê-los.
9. **Cookies:** a regra é **não usar cookie não essencial**. Enquanto for assim, não há banner; a política diz que o site não usa cookies de rastreamento. Se algum cookie não essencial for aprovado (analytics com cookie, mapa carregado sem clique), **DEVE** haver banner antes de gravar qualquer coisa, com "Recusar" tão visível e fácil quanto "Aceitar", e nada carregado antes da escolha.
10. **Data da última atualização.**

O texto da política é escrito pelo SEO/Celo; o Security revisa se cobre os itens acima. Nada de modelo copiado com dados de outra empresa.

## 5. Segredos

1. Nenhum segredo no código, no histórico do Git, no bundle do cliente (`dist/`), em issue, PR ou mensagem (regra 10).
2. Variável com prefixo `PUBLIC_` vai para o navegador: nunca pode conter chave secreta.
3. `.env` e variantes no `.gitignore`; só `.env.example` versionado.
4. Segredo que vazou **DEVE** ser revogado e trocado no provedor. Apagar do histórico não basta (o repositório é público).

## 6. Dependências

1. `package-lock.json` versionado; instalação no CI com `npm ci`.
2. `npm audit` em cada PR: vulnerabilidade alta ou crítica em dependência de produção bloqueia o merge.
3. Dependência nova só com justificativa no PR (para que serve, por que não dá para fazer sem ela). Preferir menos dependências.
4. Nada de `<script>` apontando para CDN de pacote npm (unpkg, jsDelivr); instalar pelo npm e empacotar.

## 7. Preview e contas (checklist para o Celo)

O Security não executa; o Celo confere:

- [ ] Autenticação em dois fatores no GitHub, na Vercel, no registrador do domínio e no provedor de e-mail.
- [ ] Branch `main` protegida: exige PR, aprovação e CI verde; sem push direto nem force push.
- [ ] Poucos administradores no GitHub e na Vercel.
- [ ] Previews da Vercel sem indexação (`X-Robots-Tag: noindex` ou proteção de deploy), para não aparecerem no Google com dado `PENDENTE`.
- [ ] Varredura de segredos e alerta de dependências do GitHub ligados no repositório (gratuitos para repositório público).
