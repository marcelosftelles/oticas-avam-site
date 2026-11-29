# Gate de segurança do PR #51

**APROVADO** para `6425aec1d2dd053d9269d801fc0520b5942f0deb` (atendimento por WhatsApp, issue #16). Contagem: **0 críticos, 0 altos, 0 médios, 0 baixos novos (+1 baixo persistente da barra da Vercel), 3 informativos**.

## Verificações

- **Número**: 6 links `https://wa.me/558186857441?text=...` no HTML (hero, serviços, lojas, contato, rodapé e botão flutuante), todos lidos de `src/data` (`whatsapp.number`, decisão 14). Nenhum outro número no build.
- **Texto pré-preenchido**: fixo, "Olá, vim pelo site da Óticas AVAM". Sem dado do visitante, sem parâmetro de rastreio (conforme REQUISITOS.md §1, WhatsApp).
- **Domínios**: o único domínio novo no HTML é `wa.me`, permitido em REQUISITOS.md §2. Sem widget de terceiros, sem script novo, sem formulário.
- **rel/target**: os links não usam `target="_blank"` (abrem na mesma aba), então `rel` não é necessário.
- **CSP e headers**: `astro.config.mjs`, `vercel.json` e dependências sem alteração no diff. A CSP efetiva do build (`img-src 'self' data:`, `style-src 'self'`) e os cabeçalhos do preview são os mesmos de `main`. 0 atributos `style=` e 0 manipuladores `on*=` no HTML. Os mesmos 5 hashes de `script-src` do build de `main`: nenhum script inline novo.
- `npm ci`, `npm audit` (0 vulnerabilidades) e `npm run build` passaram.

## Achados

| # | Sev. | Onde | Observação |
|---|------|------|------------|
| 1 | Baixo (persistente) | Preview | Barra da Vercel bloqueada pela CSP (já registrado nos PRs #34, #50, #55). Não afeta produção. |
| 2 | Info | `WhatsAppAction.astro` | O ícone SVG é inline, sem script nem referência externa. |
| 3 | Info | LGPD | O link só abre o WhatsApp; o site não coleta nem guarda dado. Os dados que o visitante enviar ficam sob a política do WhatsApp/Meta. A política de privacidade (#5, REQUISITOS.md) deve citar isso antes do lançamento. |
| 4 | Info | Titularidade | O número vem da decisão 14 do Celo. Confirmar que a conta de WhatsApp Business pertence à AVAM (pendência já registrada no gate do PR #49). |

## Não verificado

Abertura real do WhatsApp em celular e no desktop (depende do aplicativo do visitante).
