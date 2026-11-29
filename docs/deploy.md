# Deploy na Vercel: pausado (decisão 21 do Celo, 29/11/2026)

O Celo pediu para continuar o trabalho no site **sem publicar na Vercel por enquanto**. Para isso, o `vercel.json` tem:

```json
"git": { "deploymentEnabled": false }
```

Com a flag, a integração Git da Vercel não gera deploy automático, nem de produção (`main`) nem de prévia (PR), em nenhuma branch. O site em produção continua no último deploy feito antes da pausa (`d314158`). Os PRs seguem entrando em `main` pelos gates, com o QA rodando o build local (`npm run build`).

Fonte: [Vercel, Git configuration, `git.deploymentEnabled`](https://vercel.com/docs/project-configuration/git-configuration): tipo `Boolean` (ou objeto por branch), padrão `true`; "To turn off automatic deployments for all branches, set the property value to `false`."

## O que a documentação não confirma

- Se a flag é lida do `vercel.json` do commit que chega pelo Git. Isso decide se o próprio merge do commit que a adiciona em `main` é bloqueado. **Não está documentado**; ver o resultado do teste no PR que introduziu esta pausa.
- Se a flag bloqueia também Deploy Hooks, deploy manual (CLI, painel) e a API. A página de Deploy Hooks só cita a propriedade antiga `github.enabled`. Por segurança, ninguém deve acionar Deploy Hook nem redeploy manual durante a pausa.
- Se desliga produção e prévia em conjunto. A página fala em "all branches" sem separar os dois casos.

## Efeitos durante a pausa

- Sem links de prévia por PR: testar com `npm run build` e `npm run preview` localmente.
- O workflow `.github/workflows/rebuild-instagram.yml` só dispara um Deploy Hook. Enquanto o secret `VERCEL_DEPLOY_HOOK_URL` não existir, ele só avisa e não faz nada. **Não cadastre o secret durante a pausa.**

## Como religar

1. Abrir um PR que remove o bloco `"git": { "deploymentEnabled": false }` do `vercel.json` (ou troca para `true`). Nenhuma outra chave muda.
2. Depois do merge em `main`, a integração volta ao normal: prévia por PR e produção a partir de `main`.
3. Antes de religar, conferir o plano da Vercel (decisão 10: Hobby, limite de deploys) e a liberação do Celo.
