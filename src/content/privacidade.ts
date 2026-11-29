// Texto da página /privacidade. Uso e regras de exibição em src/content/README.md.
// Razão social, CNPJ e WhatsApp vêm de src/data (company): importe de lá, não copie para cá.
// O texto não passou por validação jurídica; essa validação é do Celo (decisões 18 e 19).

export interface PrivacySection {
  heading: string;
  /** Parágrafos em texto puro. */
  paragraphs: readonly string[];
  /** Lista opcional, exibida depois dos parágrafos. */
  items?: readonly string[];
}

export const privacidade = {
  /** Metadados da rota /privacidade (mapa em docs/seo/mapa-title-meta-headings.md, seção 6). */
  meta: {
    title: "Política de privacidade | Óticas AVAM",
    description:
      "Como o site da Óticas AVAM trata dados pessoais: o que coleta, serviços de terceiros, seus direitos pela LGPD e como pedir.",
  },
  /** Único H1 da página. */
  heading: "Política de privacidade",
  /** Data exibida como “Última atualização”; ISO para o atributo datetime. */
  updatedAt: { iso: "2026-11-29", label: "29 de novembro de 2026" },
  lead: "Este texto explica, em linguagem simples, como o site da Óticas AVAM trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).",
  sections: [
    {
      heading: "Quem é o responsável pelo site",
      paragraphs: [
        "O responsável pelo site é a Imperatriz Diamond Vision Ltda, que atua como Óticas AVAM, CNPJ 02.860.894/0001-15. As lojas ficam no Boa Vista, Recife (PE).",
      ],
    },
    {
      heading: "O que o site coleta",
      paragraphs: [
        "O site não tem formulário, cadastro, conta de usuário, comentários nem compras. Ele não coleta nem guarda dados pessoais próprios.",
        "Como em qualquer site, a hospedagem pode registrar dados técnicos da visita, como endereço IP, tipo de navegador e data e hora do acesso, para manter o site funcionando e seguro.",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "O site não usa cookies próprios, de rastreamento nem de publicidade. Por isso, não há banner de cookies.",
        "Se algum dia o site passar a usar cookies não essenciais, esta política será atualizada e o site pedirá sua escolha antes de gravar qualquer um.",
      ],
    },
    {
      heading: "Serviços de terceiros que você pode usar pelo site",
      paragraphs: [
        "O site tem links e recursos de outras empresas. Quando você os usa, essas empresas tratam seus dados segundo as próprias políticas.",
      ],
      items: [
        "WhatsApp (Meta): os botões “Fale no WhatsApp” abrem uma conversa pelo endereço wa.me. Os dados que você envia na conversa, como nome, número de telefone e mensagem, ficam no WhatsApp e são recebidos pela Óticas AVAM. Nada é enviado antes de você tocar no botão e enviar a mensagem.",
        "Google Maps: o link “Como chegar” abre o Google Maps. O mapa da loja só é carregado depois que você clica em “Ver mapa”. Nesse momento, o Google pode receber dados do seu navegador e gravar cookies, conforme a política do Google. Se você não clicar, nada do Google é carregado.",
        "Instagram (Meta): as fotos da seção Instagram são geradas no momento da publicação do site e servidas pelo próprio site, sem que seu navegador consulte o Instagram para exibi-las. Ao clicar em uma foto ou no link do perfil, você sai do site e passa a seguir as regras do Instagram.",
        "Hospedagem (Vercel): o site é hospedado na Vercel, que recebe os dados técnicos da visita descritos acima.",
      ],
    },
    {
      heading: "Transferência para fora do Brasil",
      paragraphs: [
        "A Vercel, o Google e a Meta podem processar dados em servidores fora do Brasil. Esses envios acontecem quando você visita o site (Vercel) ou usa os recursos de cada empresa (Google e Meta), e seguem as regras de transferência internacional da LGPD (art. 33).",
      ],
    },
    {
      heading: "Para que usamos os dados e quanto tempo guardamos",
      paragraphs: [
        "Os dados técnicos da visita servem apenas para exibir e proteger o site. As mensagens que você manda pelo WhatsApp servem para responder à sua dúvida sobre produtos, lojas ou atendimento.",
        "O site não coleta nem guarda dados próprios, então não há prazo de retenção a informar para ele. Os dados tratados pela hospedagem, pelo Google e pela Meta seguem as políticas dessas empresas.",
      ],
    },
    {
      heading: "Seus direitos",
      paragraphs: ["A LGPD (art. 18) garante a você, quanto aos seus dados pessoais:"],
      items: [
        "confirmar se tratamos seus dados;",
        "acessar seus dados;",
        "corrigir dados incompletos, inexatos ou desatualizados;",
        "pedir anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;",
        "pedir a portabilidade dos dados;",
        "pedir a eliminação dos dados tratados com o seu consentimento;",
        "saber com quem compartilhamos seus dados;",
        "saber que pode não dar consentimento e quais as consequências;",
        "revogar o consentimento.",
      ],
    },
    {
      heading: "Como exercer seus direitos",
      paragraphs: [
        "Mande sua solicitação pelo WhatsApp da Óticas AVAM, no número indicado abaixo. Conte qual direito você quer exercer. Para sua segurança, podemos pedir informações para confirmar que o pedido é seu.",
        "Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
      ],
    },
    {
      heading: "Mudanças nesta política",
      paragraphs: [
        "Quando algo mudar no site, esta página será atualizada e a data de “Última atualização” será alterada.",
      ],
    },
  ],
  /** O número vem de company.contacts.whatsapp.number; o link é https://wa.me/<número>. */
  contactAction: "Fale no WhatsApp sobre seus dados",
} as const satisfies { sections: readonly PrivacySection[] } & Record<string, unknown>;
