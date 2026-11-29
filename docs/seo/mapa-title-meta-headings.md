# Mapa de title, meta description e headings: landing da Óticas AVAM

Tarefa: issue #7. Autor: SEO. Data: 28/11/2026.
Base: `docs/seo/palavras.md`. Os textos completos das seções ficam na issue #8; o JSON-LD, na #9.

Tudo que não está confirmado pelo Celo está marcado `PENDENTE` e **não** entra nas versões recomendadas.

## 1. Metadados da página (rota `/`)

| Item | Recomendado | Caracteres | Limite |
|---|---|---|---|
| `<title>` | Ótica em Recife: óculos de grau e de sol \| Óticas AVAM | 54 | até ~60 |
| `<meta name="description">` | Óticas AVAM: óculos de grau e de sol com marcas como Ray-Ban, Oakley, Zeiss e Varilux. 3 lojas no Boa Vista, Recife. Veja endereços e fale com a gente. | 151 | até ~155 |
| `<html lang>` | `pt-BR` | — | — |
| canonical | `https://<domínio>/` | — | domínio **PENDENTE** (Celo ainda não confirmou se existe domínio) |
| `og:type` | `website` | — | — |
| `og:locale` | `pt_BR` | — | — |
| `og:site_name` | Óticas AVAM | — | — |
| `og:title` | Ótica em Recife: óculos de grau e de sol \| Óticas AVAM | 54 | igual ao title |
| `og:description` | Óculos de grau e de sol, lentes e marcas como Ray-Ban, Oakley, Zeiss e Varilux em 3 lojas no Boa Vista, Recife. | 111 | até ~155 |
| `og:url` | igual ao canonical | — | — |
| `og:image` | **PENDENTE** | — | Não há fotos no repositório (`docs/INVENTARIO.md`). A logo atual tem margem vazia grande e não serve sozinha. Pedir ao Celo uma imagem 1200×630 |
| `twitter:card` | `summary_large_image` | — | — |
| `robots` | `index, follow` | — | — |

### Alternativas de title (se o Celo preferir)

| Opção | Texto | Caracteres |
|---|---|---|
| A (recomendada) | Ótica em Recife: óculos de grau e de sol \| Óticas AVAM | 54 |
| B | Óticas AVAM \| Ótica no Boa Vista, Recife - PE | 45 |
| C | Ótica em Recife \| Óculos e Lentes \| Óticas AVAM | 47 |

A opção A é a recomendada porque abre com o termo principal ("ótica em Recife") e fecha com o nome da empresa. A B enfatiza o bairro e serve melhor para a fase 2.

### Por que a description é assim

- Cita só marcas confirmadas e **sem** dizer "revendedor autorizado".
- Diz "3 lojas", número confirmado. Sem "5 unidades" (inconsistência nas fontes públicas).
- Não promete exame de vista grátis (PENDENTE), preço, prazo ou nota.
- O convite final é neutro. Telefone/WhatsApp podem entrar quando o Celo confirmar.

### Condições para mudar a description

| Quando o Celo confirmar | Pode virar |
|---|---|
| Exame de vista grátis na compra do óculos completo, com condições | "...Exame de vista grátis na compra do óculos completo*" (só se as condições couberem na página; evitar asterisco sem explicação) |
| Lista de outras marcas | Trocar "marcas como" pela lista curta das principais |
| Horário de funcionamento | "Abertas de [dia] a [dia]" |

## 2. Hierarquia de headings

Regras: um único H1 na página; H2 por seção; H3 só dentro do H2. O rodapé não leva heading. Texto em HTML estático (não gerar via JS).

```
H1  Óticas AVAM: ótica em Recife para óculos de grau e de sol
    (Hero. Sub-título em <p>, não heading: "Três lojas no Boa Vista, Recife.")

H2  Sobre a Óticas AVAM
      (conteúdo: PENDENTE, falta história e diferenciais do Celo)

H2  Marcas que trabalhamos
      H3  Armações e óculos de sol: Ray-Ban, Oakley          (confirmadas)
      H3  Lentes: Zeiss, Varilux/Essilor, Hoya/Transitions    (confirmadas)
      (outras marcas: PENDENTE)

H2  Óculos de grau, óculos de sol e lentes
      H3  Óculos de grau                  (núcleo, confirmado pela bio pública)
      H3  Óculos de sol                   (idem)
      H3  Lentes                          (marcas de lentes confirmadas)
      H3  Exame de vista                  (PENDENTE: só entra se o Celo confirmar)
      H3  Ajuste e conserto               (PENDENTE)
      H3  Lentes de contato               (PENDENTE)

H2  Nossas lojas no Boa Vista, Recife
      H3  Óticas AVAM: Av. Manoel Borba, 33
      H3  Óticas AVAM: R. Dom Bôsco, 859        (grafia a alinhar com o Perfil da Empresa)
      H3  Óticas AVAM: R. Imperatriz Tereza Cristina, 134, loja 2

H2  O que os clientes dizem
      (somente avaliações reais, com nome autorizado e link da fonte.
       Sem avaliações confirmadas, a seção não vai ao ar.)

H2  Perguntas frequentes
      H3  [pergunta]   (cada uma só com resposta confirmada pelo Celo)

H2  Fale com a Óticas AVAM
      (WhatsApp, e-mail e formulário: PENDENTE)

Rodapé (sem heading): nome, endereço e telefone das 3 lojas, Instagram, TikTok,
CNPJ e razão social (confirmados, decisão 18).
```

### Sobre os termos nos headings

- **H1:** contém "Óticas AVAM" (navegacional), "ótica em Recife" (termo principal) e o produto principal. Tem 57 caracteres; é longo mas legível. Para um H1 mais curto, usar "Ótica em Recife: óculos de grau e de sol", e o nome da empresa vai para a logo e para o title.
- **H2 de lojas:** "Boa Vista, Recife" aparece uma vez no H2. Os H3 das lojas levam rua e número, o que atende às buscas por rua.
- **H2 de avaliações:** não usar "as melhores avaliações" nem nota. Só mostrar nota se houver fonte verificável e a regra de `AggregateRating` do SEO.md for respeitada (a nota 5,0 do Google é pública e **não confirmada**).
- **FAQ:** perguntas sugeridas, a responder só com dados confirmados:
  - Vocês vendem óculos pela internet? (resposta factual: não vende online; confirmado)
  - Onde ficam as lojas da Óticas AVAM no Recife? (confirmado)
  - Quais marcas vocês trabalham? (confirmado, lista parcial)
  - Quanto tempo leva para ficar pronto o óculos de grau? (PENDENTE)
  - Quais formas de pagamento? (PENDENTE)
  - Vocês fazem exame de vista? Ele é grátis? (PENDENTE)
  - Vocês fazem ajuste e conserto? (PENDENTE)
  - Aceitam convênio? (PENDENTE)
  - Têm garantia? (PENDENTE)

## 3. Mapa seção × termos × dados

| Seção | Termo principal | Termos de apoio | Dado confirmado? |
|---|---|---|---|
| Hero | ótica em Recife | óculos de grau e de sol, óticas AVAM | Sim |
| Sobre | óticas AVAM Recife | ótica Boa Vista | Parcial (história PENDENTE) |
| Marcas | Ray-Ban/Oakley/Zeiss/Varilux/Hoya Recife | lentes Zeiss Recife, lentes Varilux Recife | Sim (lista parcial) |
| Serviços | óculos de grau Recife | óculos de sol Recife, lentes | Parcial (exame, ajuste, lentes de contato PENDENTE) |
| Nossas lojas | ótica Boa Vista Recife | ótica Av. Manoel Borba, ótica Rua Dom Bosco, ótica Rua Imperatriz Tereza Cristina | Endereços sim; telefone, horário, CEP PENDENTE |
| Avaliações | — | — | PENDENTE |
| FAQ | — | marcas, lojas, venda online | Parcial |
| Contato | óticas avam contato | Instagram, TikTok | Redes sim; WhatsApp, e-mail PENDENTE |
| Rodapé | óticas avam | nome + endereços | Parcial (CNPJ PENDENTE) |

## 4. Verificações de SEO para o QA automatizar

1. Existe exatamente um `<h1>` na página.
2. Ordem dos headings sem salto (H1, H2, H3).
3. `<title>` presente, único, com até 60 caracteres.
4. `<meta name="description">` presente, com até 155 caracteres.
5. `<link rel="canonical">` presente e absoluto.
6. `<html lang="pt-BR">`.
7. Metas `og:title`, `og:description`, `og:url`, `og:image` presentes.
8. O texto principal existe no HTML sem executar JS.
9. Nenhuma ocorrência de: "melhor ótica", "menor preço", "revenda autorizada", "Joaquim Nabuco", "Derby".
10. Endereço e telefone na página idênticos a `src/data/lojas.json`.

## 5. Pendências que bloqueiam o mapa final

| Pendência | Quem fornece | Efeito |
|---|---|---|
| Domínio do site | Celo | canonical, `og:url`, sitemap |
| Imagem de compartilhamento 1200×630 e fotos | Celo | `og:image` |
| Regra do exame de vista grátis e se a AVAM faz o exame | Celo | title, description, H3 de serviços, FAQ |
| Serviços reais (ajuste, conserto, lentes de contato) | Celo | H3 de serviços, FAQ |
| Outras marcas | Celo | H3 de marcas, description |
| Grafia oficial de "Dom Bôsco/Bosco" no Perfil da Empresa | Celo | H3 da loja, NAP |
| Telefone, horário, CEP de cada loja | Celo | seção lojas, JSON-LD |
| História e diferenciais | Celo | Sobre |
| Avaliações reais com autorização | Celo | seção Avaliações |

## 6. Página `/privacidade` (issue #63)

| Item | Valor | Caracteres |
|---|---|---|
| `<title>` | Política de privacidade \| Óticas AVAM | 38 |
| `<meta name="description">` | Como o site da Óticas AVAM trata dados pessoais: o que coleta, serviços de terceiros, seus direitos pela LGPD e como pedir. | 123 |
| `robots` | `noindex, nofollow` no pré-lançamento, como o resto do site; remover junto com os demais no lançamento | — |
| canonical, `og:*` | mesma regra da home, com a URL da própria página | — |

Headings: H1 "Política de privacidade"; H2 por seção (responsável, o que coleta, cookies, serviços de terceiros, transferência, finalidade e retenção, direitos, como exercer, mudanças). Texto em `src/content/privacidade.ts`. 
