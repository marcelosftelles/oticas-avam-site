# Time de agentes do site Óticas AVAM (OpenBot)

O passo a passo de copia e cola está na página "Time AVAM no OpenBot". Este pacote guarda os arquivos.

## Hierarquia

```
Celo (dono do produto)
  └── Orquestrador (Tech Lead)
        ├── Frontend   interface em Astro
        ├── Backend    Vercel e formulário
        ├── SEO        busca e conteúdo (gate)
        ├── Security   segurança e LGPD (gate com veto)
        └── QA         testes automatizados (gate com veto)
```

Fluxo: Celo pede > Orquestrador cria issue > Frontend e Backend abrem PR (SEO entrega textos) > gate SEO > gate Security > gate QA no preview > Orquestrador resume > Celo aprova > merge e produção.

## Pastas

```
curtos/             prompt de cada agente para colar no OpenBot (até 2.000 caracteres)
repo/docs/agentes/  instruções completas; copie para docs/agentes/ do repositório oticas-avam-site
prompts/            fonte editável das instruções completas
short_prompts.py    gera curtos/ (python short_prompts.py)
make_page.py        gera a página de copia e cola
```
