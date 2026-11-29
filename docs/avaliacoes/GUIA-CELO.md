# Guia do Celo: ligar as avaliações do Google

Sem nada disso o site funciona: cada loja mostra só o link "Ver avaliações no Google". Os deploys da Vercel estão pausados (decisão 21, [docs/deploy.md](../deploy.md)); o passo da Vercel só vale quando eles voltarem. Os nomes dos menus do Google Cloud mudam; siga o sentido do passo e confira na [documentação oficial](https://developers.google.com/maps/documentation/places/web-service/overview). **Nunca mande a chave no chat nem a coloque no GitHub.**

Antes de começar, leia o risco 1 de [regras-google.md](regras-google.md): o Google pode não permitir guardar o texto das avaliações no site. A decisão sobre mostrar o texto ou só a nota e o link é sua, com o Security.

## O que só você pode fazer (resumo)

- [ ] Passo 1: projeto no Google Cloud e faturamento
- [ ] Passo 2: ativar a Places API (New)
- [ ] Passo 3: criar a chave restrita à Places API (New)
- [ ] Passo 4: descobrir e conferir os 3 Place IDs
- [ ] Passo 5: colar a chave na Vercel (quando os deploys voltarem)
- [ ] Passo 6: conferir o resultado e configurar um alerta de custo

Tempo estimado: 30 a 40 minutos.

## Passo 1. Projeto e faturamento

1. Entre em [console.cloud.google.com](https://console.cloud.google.com) com a conta Google da empresa e aceite os termos.
2. Crie um projeto (por exemplo, "Site Óticas AVAM").
3. Ligue uma conta de faturamento ao projeto. As páginas de preço do Google que li não dizem expressamente se a Places API (New) exige faturamento ativo; confirme no console. O uso abaixo da cota gratuita (passo 6) não gera cobrança.

## Passo 2. Ativar a API

No projeto: APIs e serviços > Biblioteca > **Places API (New)** > Ativar. Atenção: é a "(New)", não a "Places API" antiga.

## Passo 3. Chave de API restrita

1. APIs e serviços > Credenciais > Criar credenciais > Chave de API.
2. Edite a chave. Em **Restrições de API**, escolha "Restringir chave" e marque **só** "Places API (New)".
3. Restrição de aplicativo: a chamada sai do servidor de build, sem endereço fixo, e não de um navegador; por isso restrição por site (referenciador HTTP) não serve. Deixe sem restrição de aplicativo e proteja a chave só pela restrição de API (esta recomendação é nossa; não a conferi em página do Google).
4. Copie a chave. Ela só vai para a Vercel e, para testes locais, para um arquivo `.env` (ignorado pelo git).

## Passo 4. Place IDs das 3 lojas

Com a chave no `.env` (`GOOGLE_PLACES_API_KEY=...`), rode `npm run places:find`. O script lista candidatos para cada endereço. **Confira cada um no Google Maps** (a ficha da Óticas AVAM no endereço certo) e cole o ID no campo `googlePlaceId` de `src/data/lojas.json`, em um PR. Alternativa sem chave: a ferramenta [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id) do Google.

## Passo 5. Chave na Vercel (quando os deploys voltarem)

1. Vercel > projeto `oticas-avam-site` > Settings > Environment Variables.
2. Nome: `GOOGLE_PLACES_API_KEY` (exatamente assim, sem `PUBLIC_`). Valor: a chave. Marque **Sensitive**, se a opção aparecer.
3. Ambiente: **somente Production**.
4. Salve e faça um novo deploy.

## Passo 6. Conferir, custo e alerta

Nos logs do build procure `[avaliacoes]`:

- `N loja(s) gravadas`: funcionando.
- `sem avaliações (GOOGLE_PLACES_API_KEY não definido)`: o passo 5 não pegou.
- `nenhuma loja com googlePlaceId`: falta o passo 4.
- `HTTP 403`/`400`: chave errada, API não ativada ou chave restrita a outra API.

**Custo.** O site faz 1 chamada de Place Details por loja a cada build: **3 chamadas por build**. Como pede `reviews`, a chamada é cobrada no SKU "Place Details Enterprise + Atmosphere". Segundo a [página de preços](https://developers.google.com/maps/billing-and-pricing/pricing) (lida em 29/11/2026; a página não mostra data de atualização): cota gratuita de 1.000 chamadas por mês nesse SKU e US$ 25,00 por 1.000 chamadas até 100.000. Conta: chamadas por mês = 3 x número de builds do mês. Exemplo ilustrativo: 100 builds no mês = 300 chamadas, dentro da cota gratuita. Se pedir só nota e total (sem `reviews`), cai no SKU "Place Details Enterprise" (cota de 1.000 chamadas; US$ 20,00 por 1.000). Confira os valores atuais na página antes de ligar.

**Alerta.** No Google Cloud, crie um alerta de orçamento (Faturamento > Orçamentos e alertas) com um valor baixo, para ser avisado se algo gerar chamadas demais.

## Se a chave vazar ou o Google mudar a API

Apague a chave no console (Credenciais), crie outra com as mesmas restrições e troque o valor na Vercel. Sem a chave, o site volta ao link "Ver avaliações no Google".
