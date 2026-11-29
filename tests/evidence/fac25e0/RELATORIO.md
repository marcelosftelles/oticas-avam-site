REPROVADO — PR #34, commit fac25e094bd621ab2766bff1a6d61042b7aa7d64.

Preview público testado com x-vercel-skip-toolbar: 1. Build passou (1 página). Chromium, Firefox e WebKit em 390×844 e 1280×800. A suíte inicial terminou com 43 aprovados, 11 falhas e 114 pulados. Os pulados incluem funcionalidades futuras e verificações dependentes do site canônico ainda ausente. Detalhes em initial-results.json.

Achados para Frontend

- [MÉDIO] Favicon ausente. Abrir a home, conferir que não existe link rel=icon e requisitar /favicon.ico. Esperado 200 para um ícone válido. Obtido 404 nos seis ambientes. Reproduzido sem alterar o produto.
- [MÉDIO] Contraste durante a animação de entrada do botão “Ver endereços” no hero. Rodar axe logo após load. Esperado zero serious/critical. Obtido color-contrast serious em Chromium mobile e WebKit desktop/mobile, com razões 3,99, 4,11 e 4,14, mínimo 4,5. Alvo a[data-testid="hero-stores"]. Após esperar fontes e animações finitas concluírem, axe passou nos seis ambientes, zero serious/critical. A ocorrência depende da fase da animação e está documentada como transitória.

Exploração complementar passou 12/12 (navegação e axe estabilizado). Incluiu âncoras existentes, navegação até lojas, ausência de WhatsApp com número pendente, overflow em 320/390/768/1280, reduced motion, imagens após rolar, três lojas e destinos Maps comparados ao lojas.json. Links internos e externos, HTML sem JavaScript e Open Graph passaram na suíte inicial. Não enviei mensagens nem abri contato externo.

Teclado: Tab e Enter no skip link passaram em Chromium e Firefox. Em WebKit no Windows, Tab não focou o link na primeira tentativa. A exploração complementar focou o link programaticamente e validou Enter e destino. Isso limita a conclusão sobre a sequência natural de Tab no WebKit, e as duas falhas iniciais de teclado não são classificadas como defeito confirmado do produto.

Lighthouse mobile contra o preview, três medições válidas: Performance 100/100/100, Acessibilidade 100/100/100, Boas práticas 96/96/96, SEO 100/100/100. LCP 1405/1402/1414 ms, CLS 0/0/0. PRE_LAUNCH=1 excluiu somente is-crawlable pelo noindex autorizado. Uma coleta teve NO_NAVSTART e foi substituída por nova coleta válida. Outra tentativa de configuração falhou antes da navegação por serialização do cabeçalho, corrigida no executor local.

Capturas loaded-mobile.png e loaded-desktop.png foram feitas após percorrer a página e carregar as imagens lazy. Não existe baseline aprovada para declarar regressão visual. Comparação e aprovação visual do Celo seguem pendentes. Nenhum código de produto foi editado.

HANDOFF
Para: Orquestrador
De: QA
Tarefa: #10
Status: REPROVADO
Entregue: Gate real do preview, evidências dos seis ambientes, axe e três medições Lighthouse.
Branch / PR: qa/evidencias-pr-34 / PR #34
Pendências e riscos: Favicon e contraste transitório do hero. Tab natural no WebKit limitado pelo ambiente. Site canônico e funcionalidades futuras continuam pendentes.
Preciso de: Frontend corrigir os dois achados e devolver novo commit para QA.
