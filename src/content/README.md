# Textos da home

Em `src/pages/index.astro`, importe `home` de `../content/home`. Use `hero.heading` como o único H1, os demais `heading` de seção como H2 e os títulos de itens e unidades como H3. Renderize os textos no HTML estático.

- No hero, “Ver endereços” leva à seção de lojas. Use a mesma âncora no FAQ de localização.
- Leia os endereços, as rotas das lojas e a lista de marcas de `src/data/` ([PR #41](https://github.com/marcelosftelles/oticas-avam-site/pull/41)). O botão “Ver rota” usa o link da unidade. Se houver mudança na lista de lojas, confira a contagem no texto do hero.
- Renderize apenas as perguntas de `home.faq.items` com `answer !== null`. `null` marca resposta **PENDENTE** de confirmação. As referências a seções nas respostas podem ser ligadas às âncoras de Lojas e Marcas.
- Use o WhatsApp de `src/data/` para habilitar “Chamar a AVAM no WhatsApp”. Enquanto o número estiver pendente, siga a máscara única definida na #6 e deixe o link inativo.
- A história e os diferenciais da AVAM, os serviços adicionais, as promoções e as avaliações seguem **PENDENTE**. Mantenha esses trechos fora da página até a confirmação do Celo.

Fontes: [mapa de SEO](../../docs/seo/mapa-title-meta-headings.md), [inventário](../../docs/INVENTARIO.md) e [decisões do Celo](../../docs/decisoes/2026-11-28-decisoes-do-celo.md).

## Política de privacidade

`privacidade.ts` traz o texto da rota `/privacidade`. Use `privacidade.heading` como o único H1, cada `sections[].heading` como H2, `paragraphs` como parágrafos e `items` como lista. Mostre “Última atualização” com `updatedAt.label` (e `updatedAt.iso` no `<time datetime>`). Coloque o `contactAction` como botão com o link `https://wa.me/<company.contacts.whatsapp.number>`. Leia razão social e CNPJ de `company.legal` em `src/data/` e exiba-os no cabeçalho da seção “Quem é o responsável”, se quiser destacar. Título e description da rota estão em `privacidade.meta`. O texto não passou por validação jurídica e não deve ser apresentado como validado. Mantenha o `noindex` do pré-lançamento.
