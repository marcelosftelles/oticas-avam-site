// Lighthouse CI: Definition of Done em docs/agentes/ORQUESTRADOR.md.
// Roda a partir de tests/ (npm run lhci), sobre o build estático em dist/
// (o LHCI serve a pasta sozinho). Perfil mobile é o padrão do Lighthouse.
const path = require("node:path");

// PRE_LAUNCH=1: o layout tem noindex de propósito até o lançamento (decisão do
// Orquestrador). Nesse modo, e só nele, a auditoria `is-crawlable` é EXCLUÍDA da coleta
// (`skipAudits`), então ela não entra na nota agregada. SEO continua exigindo 1,0 para tudo
// o mais (description, canonical, lang, links, robots.txt...). Remover PRE_LAUNCH do
// workflow no lançamento: a auditoria volta sozinha e `noindex` passa a reprovar.
const preLaunch = process.env.PRE_LAUNCH === "1";

module.exports = {
  ci: {
    collect: {
      staticDistDir: path.join(__dirname, "dist"),
      numberOfRuns: 3,
      settings: {
        formFactor: "mobile",
        ...(preLaunch ? { skipAudits: ["is-crawlable"] } : {}),
        // Sem sandbox porque o runner do GitHub não permite o do Chrome.
        chromeFlags: "--no-sandbox --headless=new",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 1 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        // INP não existe em laboratório; o TBT é o substituto aceito pelo Lighthouse.
        "total-blocking-time": ["warn", { maxNumericValue: 200 }],
      },
    },
    upload: {
      // Relatório fica só no runner (artefato do workflow); nada vai para terceiros.
      target: "filesystem",
      outputDir: path.join(__dirname, "tests", "lhci-report"),
    },
  },
};
