# Cabeçalhos HTTP: especificação para o Backend

Dono da implementação: **Backend** (`vercel.json`, `astro.config.*`). Dono desta especificação: **Security**. Issue #5.

Valem para todas as respostas do site, inclusive páginas de erro, no preview e na produção.

## 1. Valores propostos

| Cabeçalho | Valor | Onde |
|---|---|---|
| `Content-Security-Policy` | ver seção 2 | `vercel.json` + `astro.config.*` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | `vercel.json` |
| `X-Content-Type-Options` | `nosniff` | `vercel.json` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | `vercel.json` |
| `Permissions-Policy` | `accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()` | `vercel.json` |
| `X-Frame-Options` | `DENY` (legado; o controle real é `frame-ancestors`) | `vercel.json` |
| `Cross-Origin-Opener-Policy` | `same-origin` | `vercel.json` |

Notas:

- **HSTS:** `max-age` de 2 anos. Defina explicitamente, mesmo que a hospedagem já envie algum valor. `preload` fica **fora** até o Celo confirmar o domínio e que todos os subdomínios têm HTTPS (entrar na lista de preload é difícil de desfazer).
- **Permissions-Policy:** o site não usa câmera, microfone, localização nem pagamento. "Como chegar" abre o Google Maps em outra aba e não precisa de `geolocation` no site.
- **Não usar** `Cross-Origin-Embedder-Policy`: quebra o mapa e o anti-bot e não traz ganho para um site estático.

## 2. Content-Security-Policy

### Política alvo (resultado efetivo no navegador)

```
default-src 'self';
script-src 'self' <hashes gerados no build> [https://challenges.cloudflare.com];
style-src 'self' <hashes gerados no build>;
img-src 'self' data:;
font-src 'self';
connect-src 'self';
frame-src https://www.google.com [https://challenges.cloudflare.com];
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
upgrade-insecure-requests
```

`https://www.google.com` em `frame-src` está liberado (decisão 4 do Celo; iframe do mapa criado só depois do clique). Itens entre `[ ]` só entram quando o recurso correspondente for aprovado (ver `REQUISITOS.md`, seção 2): `challenges.cloudflare.com` para o Cloudflare Turnstile. Nenhum outro domínio entra sem PR com aprovação do Security.

Proibido: `'unsafe-inline'` e `'unsafe-eval'` em `script-src`, curingas (`*`, `https:`) em qualquer diretiva, `data:` em `script-src`.

### Como implementar (proposta)

O site é estático, então não há nonce por requisição. A proposta usa duas políticas, que o navegador aplica juntas (o recurso precisa passar nas duas):

1. **CSP do Astro (meta tag com hashes):** o Astro 6 tem a opção estável `security.csp`, que calcula hashes dos scripts e estilos inline que ele gera e escreve a política em `<meta http-equiv="content-security-policy">`. Ela cobre `script-src`, `style-src` e as demais diretivas acima, exceto as da etapa 2. Antes de usar, confirme nomes e padrões na referência oficial de configuração (regra 13). Limitação conhecida: o `<ClientRouter />` (view transitions) é incompatível com essa CSP; não usar.
2. **CSP no cabeçalho (`vercel.json`):** a meta tag **não aceita** `frame-ancestors`, `report-uri` nem `sandbox`. Por isso o cabeçalho leva só as diretivas que não conflitam com os hashes:

```
frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
```

Não coloque `script-src` nem `style-src` no cabeçalho, senão os scripts inline com hash da meta tag serão bloqueados.

Alternativa aceita: uma única política completa no cabeçalho, com os hashes copiados do build para o `vercel.json` por script de build. O gate avalia o resultado efetivo, não o método.

Se algum script ou estilo inline não puder ter hash, mova para arquivo em `public/` ou para um módulo processado pelo Astro.

## 3. Rota da API (`/api/*`)

Além dos cabeçalhos acima:

| Cabeçalho | Valor |
|---|---|
| `Cache-Control` | `no-store` |
| `X-Robots-Tag` | `noindex` |
| `Content-Type` | `application/json; charset=utf-8` |

Sem `Access-Control-Allow-Origin` (o formulário é do mesmo domínio; CORS não deve ser liberado).

## 4. Esboço de `vercel.json` (referência, não copiar sem conferir)

Formato conferido na documentação da Vercel (`headers` com `source` e lista de `key`/`value`). Confirme a sintaxe atual em https://vercel.com/docs/project-configuration/vercel-json antes de usar.

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" }
      ]
    },
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-store" },
        { "key": "X-Robots-Tag", "value": "noindex" }
      ]
    }
  ]
}
```

## 5. Como o QA verifica

- `curl -sI <url do preview>` na home, em uma página interna, em uma URL inexistente (404) e em `/api/contato` (ou o nome definido no #17): todos os cabeçalhos da seção 1 presentes com os valores exatos.
- No navegador (Playwright), nenhuma violação de CSP no console em todas as páginas.
- O site não abre dentro de `<iframe>` em outra origem.
