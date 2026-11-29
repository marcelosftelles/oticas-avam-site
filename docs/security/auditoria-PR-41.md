# Gate de segurança do PR #41

**APROVADO** para `8c9a582c9f7b28fa147443487b3078235f703392`. 0 críticos, 0 altos, 0 médios, 0 baixos e 0 informativos.

- **Dados.** Os JSONs contêm dados comerciais. CNPJ, marcas, endereços e perfis sociais conferem com o inventário e as decisões do Celo. Os números de telefone e de WhatsApp permanecem `null`. A revisão dos quatro arquivos e a busca por padrões comuns de credenciais no histórico do PR não encontraram dados pessoais ou segredos.
- **Links.** Um teste local executou `getDirectionsUrl` para as três lojas. A função fixa HTTPS, a origem `www.google.com` e o caminho `/maps/dir/`. `URLSearchParams` codifica o endereço como valor de `destination`. Os links de rota usam só `api=1` e `destination`. O link de busca do README usa só `api=1` e `query`. Instagram e TikTok têm caminhos de perfil e nenhuma query ou fragmento. A sintaxe e os parâmetros foram verificados localmente, sem acessar destinos externos.
- **WhatsApp.** `company.contacts.whatsapp.number` está em `null` e a máscara fica em um campo de texto separado, sem dígitos. O README manda exibi-la sem link e gerar `wa.me` a partir do número confirmado. A renderização do link ativo fica para a #16.
- **Renderização.** O teste percorreu todos os valores de texto dos JSONs e não encontrou marcação HTML nem caracteres de controle. O módulo importa JSON estático e não insere HTML. As páginas, os layouts e os componentes atuais ainda não importam os dados. Na integração, use interpolação de texto do Astro e serialize o JSON-LD com segurança.
- **Dependências.** `npm audit` retornou zero vulnerabilidades conhecidas. O PR não altera dependências e passou em `git diff --check`.

## Referências

- [PR #41](https://github.com/marcelosftelles/oticas-avam-site/pull/41)
- [Formato de links do Google Maps](https://developers.google.com/maps/documentation/urls/get-started)
- [Formato de links do WhatsApp](https://faq.whatsapp.com/5913398998672934/?locale=pt_BR)
