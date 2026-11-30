# Pesquisa de palavras-chave: Óticas AVAM

Tarefa: issue #7. Autor: SEO. Data: 28/11/2026.

## Como ler este documento

- **Sem volume de busca.** Nenhum número de busca foi inventado. Ainda não há fonte de volume (ver seção 6). A prioridade abaixo vem de **intenção** e de **aderência ao que a AVAM tem confirmado**, não de volume.
- **Status** de cada termo:
  - `USAR`: dado confirmado pelo Celo, pode entrar no texto.
  - `PENDENTE`: depende de confirmação do Celo. Não entra em title, description, H1 nem texto até confirmar.
  - `NÃO USAR`: não representa a AVAM ou traz risco.
- **Seção** indica onde o termo entra na landing (Hero, Sobre, Marcas, Serviços, Nossas lojas, Avaliações, FAQ, Contato, Rodapé).
- Os termos devem aparecer de forma natural. Sem repetição forçada.

## 1. Fatos confirmados que sustentam os termos

Fonte: `docs/INVENTARIO.md` (PR #18), seção "Dados confirmados pelo Celo" (28/11/2026).

- Quatro lojas em funcionamento (decisão 26, 30/11/2026), todas no bairro **Boa Vista**, Recife (PE): Av. Manoel Borba, 23, 33 e 71; R. Dom Bosco, 859 (ficha do Google: "R. Dom Bôsco"). A unidade, na R. Imperatriz Tereza Cristina, fechou (decisão 23, 29/11/2026).
- A unidade da R. Joaquim Nabuco **não** está ativa. Nenhum termo de bairro ou rua dela (Derby, Joaquim Nabuco) deve ser usado.
- Marcas confirmadas: Ray-Ban, Zeiss, Oakley, Varilux/Essilor, Hoya, Transitions. Há outras pendentes.
- Não vende online.
- "Exame de vista grátis na compra dos óculos completo" (bio do Instagram) está **PENDENTE**.

**Consequência para a estratégia:** as quatro lojas ficam no mesmo bairro. Uma landing única consegue atender "Boa Vista" e "Recife", mas não termos de outros bairros. A busca "ótica perto de mim" é decidida sobretudo pelas fichas do Google (Perfil da Empresa), não pelo texto do site (ver seção 5).

## 2. Palavras por intenção

### 2.1 Local geral (intenção: achar uma ótica na cidade)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| ótica em Recife | Hero (H1/title), Sobre, Nossas lojas | USAR | Termo principal da página |
| óticas em Recife | Sobre | USAR | Variação plural, uso natural no texto |
| ótica Recife PE | title/meta | USAR | Basta aparecer "Recife" e "PE" na página; não forçar |
| ótica no centro do Recife | — | NÃO USAR | Não há confirmação de que a AVAM se posicione assim. Boa Vista é o bairro confirmado |

### 2.2 Local por bairro e rua (intenção: ótica numa região específica)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| ótica Boa Vista Recife | Hero (H2/sub), Nossas lojas, Rodapé | USAR | Bairro das 4 lojas |
| ótica na Boa Vista | Nossas lojas, meta | USAR | Variação sem a cidade |
| ótica Avenida Manoel Borba | Nossas lojas (loja 1) | USAR | Aparece no endereço da loja e no texto da unidade |
| ótica Rua Dom Bosco Recife | Nossas lojas (loja 2) | USAR | Atenção à grafia: o Celo escreve "Dom Bosco" (decisão 26, usada no site) e a ficha do Google usa "Dom Bôsco"; no Google e nas buscas as pessoas escrevem "Dom Bosco". Escrever o endereço **idêntico ao Perfil da Empresa** e usar a outra grafia só em texto corrido. Qual grafia o Google usa: PENDENTE (Celo/Orquestrador) |
| ótica Derby, ótica Joaquim Nabuco | — | NÃO USAR | Unidade inativa |

### 2.3 "Perto de mim" (intenção: urgência, geolocalização)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| ótica perto de mim | Nossas lojas, Contato | USAR (indireto) | O Google resolve pela localização do usuário e pelas fichas do Perfil da Empresa. No site, o que ajuda é: endereço completo e idêntico às fichas, telefone, horário, mapa, JSON-LD `Optician` por loja (issue #9). Não escrever a expressão repetida no texto |
| ótica aberta agora | Nossas lojas | PENDENTE | Depende do horário confirmado de cada loja |
| ótica perto de [ponto de referência] | Nossas lojas | PENDENTE | Pontos de referência de cada loja dependem de confirmação do Celo |

### 2.4 Produto (intenção: comprar ou trocar óculos)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| óculos de grau Recife | Hero, Serviços | USAR | "Óculos de grau e sol" consta na bio do Instagram (público); a oferta de óculos de grau e de sol é o núcleo da ótica |
| óculos de sol Recife | Hero, Serviços | USAR | Idem |
| armações de óculos Recife | Serviços, Marcas | USAR | Uso natural |
| lentes multifocais Recife | Serviços, FAQ | USAR com cuidado | A marca Varilux é confirmada e é conhecida por lentes multifocais. Dizer que a AVAM vende lentes multifocais exige confirmação do Celo. Até lá, falar só da marca |
| lentes para óculos Recife | Serviços | USAR | Zeiss, Varilux/Essilor e Hoya são marcas de lentes confirmadas |
| lentes fotossensíveis / Transitions Recife | Marcas, Serviços | USAR com cuidado | Marca Transitions confirmada (decisão 17). Citar o tipo de lente só como nome da marca, sem prometer características técnicas |
| lentes de contato Recife | Serviços | PENDENTE | Não confirmado que a AVAM vende |
| óculos infantil Recife | Serviços | PENDENTE | Não confirmado |
| óculos de grau barato / ótica barata Recife | — | NÃO USAR | Promessa de preço sem prova |
| comprar óculos online | — | NÃO USAR | A AVAM não vende online. O termo atrairia o público errado e aumentaria a rejeição |

### 2.5 Marca + cidade (intenção: achar quem vende a marca)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| Ray-Ban Recife | Marcas, FAQ | USAR | Marca confirmada |
| Oakley Recife | Marcas | USAR | Marca confirmada |
| Zeiss Recife / lentes Zeiss Recife | Marcas | USAR | Marca confirmada |
| Varilux Recife / lentes Varilux Recife | Marcas | USAR | Marca confirmada |
| Essilor Recife | Marcas | USAR | Marca confirmada (Varilux/Essilor) |
| Hoya Recife | Marcas | USAR | Marca confirmada |
| Transitions Recife | Marcas | USAR | Marca confirmada |
| "revenda autorizada", "distribuidor oficial" | — | NÃO USAR | Não há confirmação de autorização de nenhuma marca. Só dizer "trabalha com" |
| Outras marcas | Marcas | PENDENTE | Celo ainda vai listar. Cada nova marca confirmada vira um termo "marca + Recife" |

Regra de uso das marcas: citar o **nome em texto**. O uso do **logo** de cada marca pode exigir autorização do fornecedor (ver `docs/INVENTARIO.md`, seção 5).

### 2.6 Exame e serviços (intenção: precisa de exame de vista, conserto ou ajuste)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| exame de vista Recife | Serviços, FAQ | PENDENTE | Não confirmado se a AVAM faz o exame na loja, nem quem o faz (optometrista, oftalmologista) |
| exame de vista grátis Recife | — | PENDENTE | Vem só da bio do Instagram. Não pode entrar em title, meta nem H1 até o Celo confirmar a regra e as condições. Se confirmado, é um termo forte de conversão |
| ajuste de óculos / conserto de óculos Recife | Serviços, FAQ | PENDENTE | Serviço não confirmado |
| troca de lentes / receita Recife | Serviços, FAQ | PENDENTE | Serviço não confirmado |
| convênio ótica Recife | FAQ | PENDENTE | Não confirmado |

### 2.7 Navegacional (intenção: já conhece a marca AVAM)

| Termo | Seção | Status | Observação |
|---|---|---|---|
| óticas avam | title, H1, Rodapé | USAR | Nome da empresa |
| ótica avam recife | title, Sobre | USAR | |
| óticas avam boa vista | Nossas lojas | USAR | |
| ótica avam manoel borba / dom bosco | Nossas lojas | USAR | Uma por loja |
| avam óculos | Hero | USAR | |
| óticas avam instagram / tiktok | Contato, Rodapé | USAR | Links reais: Instagram e TikTok confirmados |

## 3. Priorização

Sem volume, a ordem de trabalho vem da intenção e da confirmação:

1. **Núcleo (entra já):** ótica em Recife, ótica Boa Vista Recife, óticas AVAM, óculos de grau e de sol Recife.
2. **Marcas (entra já):** Ray-Ban, Oakley, Zeiss, Varilux/Essilor, Hoya, Transitions + Recife. É a diferenciação mais concreta que a AVAM tem.
3. **Por loja:** nome da rua e do bairro nos cartões de cada unidade e, na fase 2, em páginas próprias.
4. **Aguardando o Celo:** exame de vista, lentes de contato, conserto, convênios, horário.

## 4. Termos que não vão para o site

Para evitar desvios de conteúdo:

- Termos de preço e promessa ("barato", "a melhor ótica de Recife", "menor preço").
- Termos de venda online.
- Nomes de concorrentes.
- Derby / R. Joaquim Nabuco (unidade inativa).
- Cidades ou bairros onde a AVAM não tem loja confirmada.
- "5 unidades" ou "2 unidades": as fontes públicas se contradizem (ver `docs/INVENTARIO.md`). O site diz **4 lojas** enquanto essa for a confirmação do Celo.

## 5. Busca local: o que o site não resolve sozinho

A busca "ótica perto de mim" e o mapa do Google dependem do **Perfil da Empresa no Google** (relevância, distância, destaque). O site apoia, mas não substitui. Pontos do inventário que prejudicam hoje:

- Ficha da R. Dom Bôsco sem telefone e sem avaliações.
- Ficha da R. Joaquim Nabuco ainda existe, sem número e sem telefone, apesar de a unidade estar inativa.
- Telefones divergentes entre Google e diretórios.

Isso é feito fora do site e está fora do escopo da #7. Fica como recomendação ao Orquestrador e ao Celo, que precisa informar quem administra as fichas.

O site deve repetir **nome, endereço e telefone exatamente como estão no Perfil da Empresa** (NAP idêntico). Esses dados vão em `src/data/lojas.json` (issue #6).

## 6. Volume de busca: como obter, sem inventar

Nenhum volume foi usado aqui. Fontes que podem ser usadas depois, com a aprovação do Celo quando exigirem conta:

- **Google Search Console** (grátis, mostra buscas reais depois do site no ar). Precisa que o Celo verifique o domínio.
- **Insights do Perfil da Empresa no Google**: buscas que levaram às fichas. Precisa de acesso de administrador às fichas.
- **Planejador de palavras-chave do Google Ads**: dá faixas de volume. Exige conta no Google Ads; **não criar conta sem aprovação do Celo**.

Depois de 4 a 8 semanas no ar, rever a priorização com dados reais do Search Console.

## 7. Fase 2 (proposta): uma página por loja

Como as quatro lojas ficam no mesmo bairro, a landing única cobre "Recife" e "Boa Vista". O ganho de páginas por loja está em:

- buscas por rua e por referência ("ótica Av. Manoel Borba", "ótica Rua Dom Bosco");
- uma `Optician` JSON-LD e um mapa por página;
- ligar cada ficha do Google a uma URL própria.

Proposta de URL: `/lojas/manoel-borba-23`, `/lojas/manoel-borba-33`, `/lojas/manoel-borba-71` e `/lojas/dom-bosco`. Cada página precisa de conteúdo próprio e útil (fachada, ponto de referência, horário, como chegar). Sem isso, as quatro páginas ficam muito parecidas e não ajudam. **Condição:** o Celo fornecer fotos, telefone, horário e referência de cada loja. Fica para o Orquestrador decidir se vira issue e se registra em `docs/decisoes/`.
