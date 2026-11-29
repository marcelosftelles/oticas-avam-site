# Checklist do gate de segurança (por PR)

Usado pelo Security em todo PR para `main`. Base: `REQUISITOS.md` e `headers.md`. Resultado em `docs/security/auditoria-PR-<número>.md`.

**Regra do veto:** um achado CRÍTICO ou ALTO aberto = **REPROVADO**. Só o Celo aceita risco alto, por escrito no canal, registrado em `riscos-aceitos.md`.

**Limites:** testar só o código do repositório e o preview da Vercel do próprio projeto. Teste do formulário com poucas requisições manuais. Nada de varredura agressiva, força bruta ou teste contra produção ou terceiros.

Itens que não se aplicam ao PR ficam marcados `N/A`.

## 1. Segredos

- [ ] Varredura de segredos no diff e no histórico da branch (ex.: `gitleaks detect`, ou o secret scanning do GitHub). Segredo real = **CRÍTICA**.
- [ ] Nenhuma variável `PUBLIC_` com valor secreto. Segredo no bundle = **CRÍTICA**.
- [ ] `dist/` (build) sem chave, token ou URL de API privada: `grep -rEi "(api[_-]?key|secret|token|sk_live|sk_test)" dist/`.
- [ ] `.env*` fora do Git; `.env.example` só com valores fictícios.

## 2. Dependências

- [ ] `package-lock.json` atualizado junto com `package.json`.
- [ ] `npm audit --omit=dev`: alta ou crítica em produção = **ALTA**. Em dependência só de desenvolvimento = **MÉDIA**.
- [ ] Dependência nova tem justificativa no PR. Sem justificativa = **BAIXA**.

## 3. Cabeçalhos (no preview)

- [ ] `curl -sI` na home, numa página interna, numa 404 e na rota `/api/*`: todos os valores de `headers.md` presentes.
- [ ] CSP efetiva (cabeçalho + meta) sem `unsafe-inline`/`unsafe-eval` em `script-src`, sem curinga e só com domínios aprovados. CSP ausente ou com `unsafe-eval` = **ALTA**. Domínio a mais não aprovado = **MÉDIA**.
- [ ] `frame-ancestors 'none'` no cabeçalho. Ausente = **MÉDIA**.
- [ ] HSTS, nosniff, Referrer-Policy e Permissions-Policy presentes. Cada ausente = **MÉDIA**.
- [ ] Console do navegador sem violação de CSP em todas as páginas alteradas.

## 4. Terceiros

- [ ] Todo `src=`/`href=` para outro domínio está na tabela da seção 2 de `REQUISITOS.md` ou tem aprovação registrada. Script de terceiro não aprovado = **ALTA**.
- [ ] Script externo de versão fixa com `integrity` e `crossorigin`.
- [ ] Mapa ou vídeo só carrega após clique (aba Network vazia de requisições ao terceiro antes do clique).
- [ ] Fontes servidas do próprio domínio.
- [ ] Busca rápida: `grep -rEn "https?://" src/ | grep -v "oticasavam\|wa.me\|google.com/maps"` e revisar cada resultado.

## 5. Links

- [ ] Todo `target="_blank"` com `rel="noopener noreferrer"`: `grep -rn 'target="_blank"' src/`. Ausente = **BAIXA**.
- [ ] Nenhum link para domínio não confirmado, encurtador ou `javascript:`. Domínio não confirmado = **MÉDIA**.

## 6. Formulário (PRs do #16 e #17)

No preview, com poucas requisições:

- [ ] Envio válido chega ao e-mail de destino e responde sucesso.
- [ ] Campo obrigatório vazio, campo acima do limite e corpo acima de 10 KB são rejeitados no servidor (`400`/`413`) mesmo sem o JavaScript da página.
- [ ] `GET` e outros métodos: `405`.
- [ ] `Origin` de outro domínio: rejeitado.
- [ ] Honeypot preenchido: descartado, sem e-mail enviado.
- [ ] Nome ou e-mail com `\r\n` (ex.: `teste%0d%0aBcc: x@exemplo.com`) não cria cabeçalho novo no e-mail recebido. Injeção possível = **ALTA**.
- [ ] Mensagem com `<script>` aparece como texto no e-mail. HTML executado = **ALTA**.
- [ ] Seis envios seguidos do mesmo IP em 10 minutos: o sexto recebe `429`. Sem limite e sem risco aceito = **MÉDIA**.
- [ ] Erro (ex.: provedor fora): mensagem genérica, sem stack trace ou nome de serviço. Vazamento de detalhe interno = **MÉDIA**.
- [ ] Código da função não registra nome, contato, mensagem nem IP. Dado pessoal em log = **ALTA**.
- [ ] Anti-bot validado no servidor com a chave secreta (se aprovado).

## 7. LGPD (PRs que tocam formulário, rodapé ou `/privacidade`)

- [ ] Formulário pede só os campos da seção 4.1 de `REQUISITOS.md`. Campo de saúde (receita, grau) ou CPF = **ALTA**.
- [ ] Caixa de ciência obrigatória e **desmarcada** por padrão; aviso curto e link para `/privacidade` junto ao botão. Caixa pré-marcada = **ALTA**. Aviso ausente = **MÉDIA**.
- [ ] `/privacidade` existe, está linkada no rodapé e cobre os 10 itens da seção 4.5. Página ausente quando o formulário vai ao ar = **ALTA**. Item faltando = **MÉDIA**.
- [ ] Nenhum cookie não essencial gravado antes de escolha do visitante (DevTools > Application > Cookies, em navegação nova). Cookie de rastreamento sem consentimento = **ALTA**.
- [ ] Se houver banner: "Recusar" com o mesmo destaque de "Aceitar".
- [ ] Dados da empresa na política (controlador, CNPJ, canal) vêm de `src/data/` ou ficam `PENDENTE`, nunca inventados.

## 8. Resultado

Preencher no relatório:

```
Veredito: APROVADO | REPROVADO
Contagem: CRÍTICA n | ALTA n | MÉDIA n | BAIXA n | INFORMATIVA n
```

Cada achado no formato:

```
[SEVERIDADE] Título curto
Onde: arquivo e linha, ou URL do preview
Risco: o que um atacante consegue fazer
Evidência: como reproduzir
Correção proposta: o que mudar e quem é o dono
```

MÉDIA e BAIXA não bloqueiam, mas viram issue com dono e prazo antes da produção.
