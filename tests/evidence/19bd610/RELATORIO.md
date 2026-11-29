APROVADO — Gate QA do PR #34 no head 19bd610a18b6a0ef1180e15b932a5a9fb80ade1c.

Preview público conferido com x-vercel-skip-toolbar: 1. Os dois bloqueios anteriores foram corrigidos.

- /favicon.ico responde HTTP 200 e contém dados; a home declara link rel=icon. Passou nos seis ambientes.
- Contraste do botão do hero: mínimo 5,0366:1, superior a 4,5:1. Instrumentação instalada antes dos scripts da página amostrou cada requestAnimationFrame desde a primeira presença do botão até pelo menos 1 segundo, cobrindo os 180 ms de atraso e os 520 ms da entrada. Foram 61/60/163/169/52/53 amostras em Chromium desktop/mobile, Firefox desktop/mobile e WebKit desktop/mobile. Cor #e00000 sobre #ffffff e opacidade composta 1 em todas as amostras. A alteração CSS também elimina a interpolação de opacidade e cor durante a entrada.
- Playwright: 78 aprovados, zero falhas, 102 pulados com motivo. Chromium, Firefox e WebKit, 390×844 e 1280×800. Inclui axe antes e depois das animações, zero serious/critical, smoke, favicon, links, HTML estático, SEO, Open Graph e headers na home e 404.
- Exploração: navegação para lojas, destinos de todas as âncoras, ausência de WhatsApp com número pendente, três lojas e URLs Maps comparadas a lojas.json. Sem overflow em 320/390/768/1280 e percurso com reduced motion. Três itens de FAQ abriram por clique e fecharam por Enter.
- Build passou, com uma página. Lighthouse mobile contra o preview, três coletas válidas com Chrome instalado: Performance 100/100/100, Acessibilidade 100/100/100, Boas práticas 100/100/100 e SEO 100/100/100. LCP 1407/1402/1405 ms e CLS 0/0/0. Asserções sem falhas. PRE_LAUNCH=1 exclui somente is-crawlable pelo noindex autorizado. Uma tentativa anterior com o Chromium do Playwright falhou na gravação do trace (NO_NAVSTART), e foi substituída pelas três coletas válidas.

Limites preservados: Tab e Enter naturais passaram em Chromium e Firefox. Em WebKit/Windows, o skip link foi focado programaticamente para validar Enter e destino; a sequência natural de Tab continua sem confirmação. Os 102 skips correspondem às funcionalidades futuras e aos testes dependentes de site canônico, múltiplas páginas ou 404 customizada. Não há baseline aprovada para declarar regressão visual. A aprovação visual cabe ao Celo. Toolbar bloqueada por CSP permanece conforme parecer Security.

Os arquivos resultado.json e playwright-report.zip guardam o resultado e o relatório navegável. hero-frame-summary.json resume a medição por frame, cujos dados completos estão anexados no resultado Playwright. Capturas loaded-mobile.png e loaded-desktop.png foram feitas após carregar as imagens lazy. Nenhum código de produto foi editado.

HANDOFF
Para: Orquestrador
De: QA
Tarefa: #10
Status: APROVADO
Entregue: Dois bloqueios corrigidos e confirmados, 78 testes aprovados, zero violações axe serious/critical e Lighthouse 100 nas quatro categorias em três coletas.
Branch / PR: qa/evidencias-pr-34 / PR #34
Pendências e riscos: Tab natural em WebKit sem confirmação. Funcionalidades futuras e domínio canônico seguem pendentes. Aprovação visual do Celo.
Preciso de: nada
