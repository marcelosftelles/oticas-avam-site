# Guia do Celo: ligar o feed do Instagram @oticasavam

Sem nada disso o site funciona normalmente: a home mostra só o botão "Siga no Instagram". Os nomes dos menus da Meta e do Instagram mudam de vez em quando; se algo estiver com outro nome, siga o sentido do passo e consulte a [documentação oficial](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/get-started). **Nunca mande o token no chat nem o coloque no GitHub.** Ele só vai para a Vercel.

## O que só você pode fazer (resumo)

- [ ] Passo 1: deixar o @oticasavam como conta profissional
- [ ] Passo 2: criar o app na Meta (conta de desenvolvedor e termos)
- [ ] Passo 3: gerar o token
- [ ] Passo 4: colar o token na Vercel
- [ ] Passo 5: criar o Deploy Hook na Vercel e cadastrá-lo no GitHub
- [ ] Passo 6: conferir o resultado e marcar um lembrete

Tempo estimado: 30 a 45 minutos.

## Passo 1. Conta profissional no Instagram

A API não funciona com conta pessoal. No app do Instagram, logado no @oticasavam: Configurações > Tipo de conta e ferramentas > Mudar para conta profissional (tipo Empresa). Se o perfil já mostra "Painel profissional", já está pronto.

## Passo 2. App na Meta

1. Entre em [developers.facebook.com](https://developers.facebook.com) com uma conta do Facebook (pode ser a sua) e conclua o cadastro de desenvolvedor, aceitando os termos.
2. Meus apps > Criar app. Tipo de app: **Empresa (Business)**. Dê um nome, por exemplo "Site Óticas AVAM".
3. No painel do app, adicione o produto **Instagram** e abra **Instagram > Configuração da API com login do Instagram** (em inglês: "API setup with Instagram business login").
4. Em "Gerar tokens de acesso", use **Adicionar conta** e entre no @oticasavam. Se a Meta pedir para aceitar um convite de testador do Instagram, aceite no próprio Instagram.
5. Permissão necessária: somente **`instagram_business_basic`** (ler perfil e posts). Não peça nenhuma outra.
6. Não precisa de Revisão do App nem de verificação de empresa: o app é só para a conta que você mesmo administra (acesso padrão).

## Passo 3. Gerar o token

Na mesma tela, ao lado da conta @oticasavam, clique em **Gerar token**, entre no Instagram quando pedir e **copie o token**. Ele vale 60 dias e o site o renova sozinho (veja "Renovação").

## Passo 4. Colar o token na Vercel

1. [vercel.com](https://vercel.com) > projeto `oticas-avam-site` > Settings > Environment Variables.
2. Nome: `INSTAGRAM_ACCESS_TOKEN` (exatamente assim, sem `PUBLIC_`).
3. Valor: o token copiado. Marque como **Sensitive**, se a opção aparecer.
4. Ambientes: **somente Production**. Não marque Preview nem Development: o token não deve ficar disponível nos builds de PR.
5. Salve e faça um novo deploy (Deployments > menu do deploy > Redeploy). O deploy do passo 5 também serve.

## Passo 5. Atualização automática a cada 6 horas

1. Na Vercel: projeto > Settings > Git > **Deploy Hooks**. Nome `instagram-rebuild`, branch `main`. Crie e copie a URL (é um segredo).
2. No GitHub: repositório `oticas-avam-site` > Settings > Secrets and variables > Actions > **New repository secret**. Nome `VERCEL_DEPLOY_HOOK_URL`, valor: a URL do hook.
3. Para testar já: aba Actions > "Rebuild do feed do Instagram" > Run workflow.

Custo: nenhum. São cerca de 4 deploys por dia, dentro do plano Hobby.

## Passo 6. Conferir

Depois do deploy, abra o site e veja a seção "No Instagram". Nos logs do build (Vercel > Deployments > o deploy > Build Logs) procure `[instagram]`:

- `N post(s) gravados` e `token renovado`: funcionando.
- `sem feed (INSTAGRAM_ACCESS_TOKEN não definido)`: o passo 4 não pegou (confira o nome e o ambiente Production).
- `sem feed (API respondeu HTTP 400/401...)`: token inválido ou vencido. Gere outro (passo 3) e troque o valor na Vercel.

## Renovação

- O token dura 60 dias, mas a cada deploy o site pede à Meta mais 60 dias. Com deploy a cada 6 horas, ele não deve vencer.
- **Na primeira renovação real**, confira o log do build (`[instagram] token renovado`): se aparecer "a Meta devolveu um token diferente", gere e cole o novo token (passos 3 e 4). A documentação da Meta não deixa claro se o texto muda; só a primeira renovação real mostra.
- O GitHub **desativa agendamentos de repositório sem atividade por 60 dias**. Se o feed parar de atualizar, abra a aba Actions e reative o workflow (ou faça qualquer commit).
- Se o token vencer, nada quebra: o site volta ao botão "Siga no Instagram" até você gerar outro.
- Revise o token a cada 45 dias: lembrete no calendário para conferir o log do build e, se preciso, gerar um novo.

## Se você trocar a senha do Instagram ou remover o app

O token deixa de valer. Repita os passos 3 e 4.
