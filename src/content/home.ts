import { storeCountText } from "../data";

export const home = {
  hero: {
    heading: "Ótica em Recife: óculos de grau e de sol",
    lead: `Óculos de grau e de sol em ${storeCountText} lojas na Boa Vista.`,
    storesAction: "Ver endereços",
    // Textos de interface do hero (antes fixos em index.astro); a revisar pelo SEO.
    moreAction: "Óculos e lentes",
    motionPause: "Pausar animação do fundo",
    facadeAlt: "Fachada de uma loja da Óticas AVAM na Boa Vista",
  },
  // Texto alternativo das fotos da página (a revisar pelo SEO). Hero: foto da fachada enviada pelo Celo; Óculos de sol:
  // post do Instagram @oticasavam; as demais, ficha do Google Maps (origem em public/img/README.md). Fotos reais: publicadas pela própria Óticas AVAM
  // na ficha do Google Maps da Av. Manoel Borba, 33 (origem em public/img/README.md).
  photos: {
    hero: "Fachada da Óticas AVAM na Av. Manoel Borba, 33, com o letreiro vermelho e branco e vitrines de armações",
    servicesFrames: "Armação de grau transparente Vogue Eyewear em frente ao estojo, no balcão de uma loja da Óticas AVAM",
    servicesSun: "Mulher com óculos de sol de armação escura ao ar livre, com uma placa azul ao fundo",
    servicesLenses: "Imagem ilustrativa de uma lente óptica nas mãos de uma pessoa",
    about: "Interior de uma loja da Óticas AVAM, com mesa de atendimento e vitrines de armações",
    faq: "Vitrine de vidro com armações de grau e de sol em uma loja da Óticas AVAM",
    contact: "Vitrines de armações e painéis de campanha em uma loja da Óticas AVAM",
  },
  about: {
    heading: "Sobre a Óticas AVAM",
    body: `São ${storeCountText} lojas da AVAM na Boa Vista, Recife. Os endereços e as marcas confirmadas estão nesta página.`,
  },
  services: {
    heading: "Óculos de grau, sol e lentes",
    items: [
      {
        heading: "Óculos de grau",
        body: "Se você já tem uma receita, leve-a quando for escolher a armação.",
      },
      {
        heading: "Óculos de sol",
        body: "Experimente a armação e repare no apoio sobre o nariz e atrás das orelhas.",
      },
      {
        heading: "Lentes",
        body: "Conte em que situações você mais usa os óculos, como leitura, computador ou direção.",
      },
    ],
  },
  brands: {
    heading: "Marcas que trabalhamos",
    body: "A AVAM trabalha com marcas de armações e de lentes, como Ray-Ban, Oakley, Zeiss, Varilux e Transitions.",
    // Rótulos e controle da vitrine (antes fixos em BrandShowcase.astro); a revisar pelo SEO.
    framesLabel: "Armações",
    lensesLabel: "Lentes",
    // Mulher apontando para a vitrine (ilustração enviada pelo Celo). Vazio = decorativa; o SEO define se vira descritivo.
    pointerAlt: "",
    showcasePause: "Pausar a vitrine de marcas",
  },
  // Rótulos da seção de avaliações do Google (cartão da nota); a revisar pelo SEO.
  reviews: {
    heading: "O que os clientes dizem no Google",
    allAction: "Ver todas as avaliações no Google",
    newTab: "(abre em nova aba)",
    sourcePrefix: "Avaliações do Google · consulta em",
    scoreLabel: "Nota no Google",
    countLabel: "avaliações",
    listingPrefix: "na ficha da",
    consultedPrefix: "consulta em",
    // Só para leitor de tela: "Nota 5 de 5." em cada citação e "5,0 de 5" na nota geral (a revisar pelo SEO).
    ratingPrefix: "Nota",
    outOfFive: "de 5",
  },
  stores: {
    heading: "Nossas lojas na Boa Vista, Recife",
    body: "Escolha uma unidade para abrir o trajeto no Google Maps.",
    directionsAction: "Ver rota",
  },
  faq: {
    heading: "Perguntas frequentes",
    items: [
      {
        question: "Vocês vendem óculos pela internet?",
        answer: "A venda é presencial, nas lojas da AVAM.",
      },
      {
        question: "Onde ficam as lojas da Óticas AVAM?",
        answer: "Todas ficam na Boa Vista, em Recife. Veja os endereços na seção Nossas lojas.",
      },
      {
        question: "Com quais marcas a AVAM trabalha?",
        answer: "Na seção Marcas, você encontra os nomes das marcas de armações, óculos de sol e lentes.",
      },
      {
        question: "Quais são os horários das lojas?",
        answer: null,
      },
      {
        question: "Quanto tempo leva para os óculos de grau ficarem prontos?",
        answer: null,
      },
      {
        question: "Preciso levar receita para comprar óculos de grau?",
        answer: null,
      },
      {
        question: "Quais formas de pagamento vocês aceitam?",
        answer: null,
      },
      {
        question: "Vocês oferecem exame de vista? Há condições para fazer o exame?",
        answer: null,
      },
      {
        question: "Vocês fazem ajuste ou conserto de óculos?",
        answer: null,
      },
      {
        question: "Vocês vendem lentes de contato?",
        answer: null,
      },
      {
        question: "Vocês aceitam convênios?",
        answer: null,
      },
      {
        question: "Os óculos têm garantia? O que ela cobre?",
        answer: null,
      },
      {
        question: "Onde posso consultar as promoções da AVAM?",
        answer: null,
      },
    ],
  },
  whatsappChoice: {
    // Escolha de loja do botão flutuante e das chamadas gerais de WhatsApp (decisão 30). Cada opção usa stores[].shortName e stores[].whatsapp.
    title: "Com qual loja você quer falar?",
    hint: "Escolha a loja para abrir o WhatsApp.",
    optionAction: "Abrir o WhatsApp da loja",
    closeAction: "Fechar",
  },
  contact: {
    // Personagem apontando para o texto (imagem enviada pelo Celo). Vazio = decorativa (o SEO confere).
    hostAlt: "",
    heading: "Fale com a Óticas AVAM",
    body: "Mande sua dúvida sobre armações, lentes ou a unidade que você pretende visitar.",
    whatsappAction: "Chamar a AVAM no WhatsApp",
  },
  footer: {
    // Crédito pedido pelo Celo (04/12/2026): texto pequeno na linha do CNPJ, sem link.
    credit: "Created by: Telles Engineering",
  },
} as const;
