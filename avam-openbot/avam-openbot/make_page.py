# Gera a página "copia e cola" com os prompts prontos de cada agente
from html import escape
from pathlib import Path

BASE = Path(__file__).parent
PRONTOS = BASE / "prontos"
OUT = BASE / "page"

# nome, cor sugerida (nome, hex), modelo recomendado, motivo, ferramentas, resumo
BOTS = [
    ("Orquestrador", ("Roxo", "#8b5cf6"), "Claude Opus 5.5", "planeja, coordena e segura os gates; precisa do melhor raciocínio",
     "GitHub (issues, PRs, leitura do repositório)", "Tech Lead. Único que distribui tarefas e fala com você."),
    ("Frontend", ("Azul", "#3b82f6"), "Claude Sonnet 5.5", "escreve a maior parte do código; bom equilíbrio entre qualidade e custo",
     "GitHub, navegador para conferir o preview", "Interface em Astro. Projeta e codifica direto no código."),
    ("Backend", ("Laranja", "#f97316"), "Claude Sonnet 5.5", "configuração e endpoint pequeno",
     "GitHub, Vercel", "Vercel e formulário. Build, preview e endpoint de contato."),
    ("SEO", ("Amarelo", "#eab308"), "Claude Sonnet 5.5", "textos, SEO e dados estruturados",
     "GitHub, busca na web, navegador", "Busca e conteúdo. Textos, dados das lojas e JSON-LD."),
    ("Security", ("Vermelho", "#ef4444"), "Claude Opus 5.5", "auditoria de segurança erra menos com o modelo mais forte",
     "GitHub (leitura e comentários), navegador", "Segurança e LGPD. Só audita. Tem veto."),
    ("QA", ("Verde água", "#14b8a6"), "Claude Sonnet 5.5", "escreve e roda testes",
     "GitHub, navegador, execução de comandos", "Testes automatizados. Playwright, axe e Lighthouse. Tem veto."),
]

MESSAGES = [
    ("Kickoff (primeira mensagem para o Orquestrador)",
     "@Orquestrador Kickoff do projeto do site da Óticas AVAM. O material já iniciado está em materiais/ no repositório oticas-avam-site.\n"
     "1. Faça o inventário em docs/INVENTARIO.md.\n"
     "2. Liste tudo que precisa de confirmação minha (dados das lojas, marcas, promoções, fotos).\n"
     "3. Proponha o backlog inicial como issues.\n"
     "Não distribua tarefas antes da minha aprovação."),
    ("Aprovar o backlog",
     "@Orquestrador Backlog aprovado. Pode distribuir. Comece pelos design tokens e pelo hero + seção Lojas do Frontend, "
     "em paralelo com os textos e o lojas.json do SEO e a configuração da Vercel do Backend."),
    ("Aprovar a direção visual",
     "@Orquestrador Direção visual aprovada no preview. O Frontend pode construir as demais seções seguindo os tokens atuais."),
    ("Pedir ajuste na direção visual",
     "@Orquestrador A direção visual ainda não está aprovada. Ajustes: (descreva aqui). Peça ao Frontend uma nova versão do hero e da seção Lojas antes de seguir."),
    ("Pedir status",
     "@Orquestrador Status do projeto: o que está pronto, o que está em andamento, o que está bloqueado e o que depende de mim."),
    ("Aprovar merge e produção",
     "@Orquestrador Entrega aprovada. Pode fazer o merge do PR em main e seguir para produção."),
]

RELAY = ("Modo relé (se o agente não responder à menção no grupo)",
         "Mensagem do Orquestrador para você (cole aqui a tarefa que o Orquestrador escreveu):\n\n"
         "(tarefa)\n\n"
         "Responda seguindo suas instruções e termine com o bloco HANDOFF.")


def prompt_of(name: str) -> str:
    return (BASE / "curtos" / f"{name}.txt").read_text(encoding="utf-8").strip()


def bot_card(i, bot):
    name, (cname, chex), model, why, tools, summary = bot
    text = prompt_of(name)
    pid = f"p{i}"
    return f"""
<article class="bot" style="--c:{chex}" id="bot-{i}">
  <header class="bot-head">
    <span class="avatar" aria-hidden="true"></span>
    <div><h3>{escape(name)}</h3><p class="sum">{escape(summary)}</p></div>
    <label class="done"><input type="checkbox" data-k="bot{i}"> Criado</label>
  </header>
  <ol class="fields">
    <li><span class="lbl">Cor do avatar</span><span class="val"><span class="dot"></span>{cname}</span></li>
    <li><span class="lbl">Nome</span><code class="val" id="n{i}">{escape(name)}</code><button class="cp" data-t="n{i}">Copiar</button></li>
    <li><span class="lbl">Em que este agente deve ajudar?</span><span class="val">{f"{len(text):,}".replace(",", ".")} de 2.000 caracteres</span><button class="cp main" data-t="{pid}">Copiar prompt</button></li>
    <li><span class="lbl">Modelo</span><span class="val"><b>{escape(model)}</b> <small>{escape(why)}</small></span></li>
    <li><span class="lbl">Ferramentas depois</span><span class="val">{escape(tools)}</span></li>
  </ol>
  <details><summary>Ver o prompt</summary><pre id="{pid}">{escape(text)}</pre></details>
</article>"""


def msg_block(i, title, text):
    mid = f"m{i}"
    return f"""
<div class="msg"><div class="msg-top"><h4>{escape(title)}</h4><button class="cp" data-t="{mid}">Copiar</button></div>
<pre id="{mid}">{escape(text)}</pre></div>"""


def build():
    cards = "".join(bot_card(i, b) for i, b in enumerate(BOTS))
    msgs = "".join(msg_block(i, t, x) for i, (t, x) in enumerate(MESSAGES))
    relay = msg_block(99, *RELAY)
    org = "".join(
        f'<div class="node" style="--c:{b[1][1]}"><span class="avatar sm"></span><b>{escape(b[0])}</b><small>{escape(b[5].split(".")[0])}</small></div>'
        for b in BOTS[1:]
    )
    html = TEMPLATE.replace("{{CARDS}}", cards).replace("{{MSGS}}", msgs).replace("{{RELAY}}", relay).replace("{{ORG}}", org)
    OUT.mkdir(exist_ok=True)
    (OUT / "index.html").write_text(html, encoding="utf-8")


TEMPLATE = """<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Time AVAM no OpenBot</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Source+Sans+3:wght@400;600&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
/* VOICE: manual de montagem objetivo, sem enfeite
   IDEA: ficha de montagem de uma ótica, um cartão por peça
   PICTURE: organograma do time com os avatares coloridos do OpenBot
   COLOUR and TYPE: branco e grafite, cada agente com a cor do próprio avatar; Sora + Source Sans 3
   LAYOUT: coluna única, passos em sequência, cartões de agente empilhados */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#141416);--ink:light-dark(#1b1c1f,#ececef);--mute:light-dark(#5d6068,#a4a7b0);
--line:light-dark(#e3e4e8,#2c2d33);--card:light-dark(#f6f6f8,#1c1d21);--code:light-dark(#eeeef2,#24252b);--acc:#8b5cf6}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Source Sans 3",system-ui,sans-serif;overflow-x:clip}
.wrap{max-width:900px;margin:0 auto;padding:clamp(24px,4vw,56px) max(4vw,16px)}
h1,h2,h3,h4{font-family:Sora,system-ui,sans-serif;line-height:1.1;text-wrap:balance;margin:0}
h1{font-size:clamp(32px,5vw,46px)}h2{font-size:26px;margin:56px 0 8px}h3{font-size:20px}h4{font-size:16px}
p{margin:.5em 0}.lead{color:var(--mute);max-width:62ch}
code,pre{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:14px}
pre{background:var(--code);padding:14px 16px;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;margin:10px 0 0;max-height:420px;overflow:auto}
.org{margin:32px 0 8px;padding:24px;border:1px solid var(--line);border-radius:18px;background:var(--card);display:grid;gap:18px;justify-items:center}
.top{display:grid;gap:10px;justify-items:center;text-align:center}
.pill{padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:var(--bg);font-weight:600}
.pill.foco{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 25%,transparent)}
.stem{width:2px;height:16px;background:var(--line)}
.row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%;border-top:2px solid var(--line);padding-top:16px}
.node{display:grid;justify-items:center;text-align:center;gap:4px;font-size:14px}.node small{color:var(--mute);line-height:1.2}
.avatar{width:44px;height:44px;border-radius:13px;background:var(--c);transform:rotate(45deg) scale(.82);position:relative;flex:none;
box-shadow:inset -4px -5px 0 rgba(0,0,0,.18),inset 3px 3px 0 rgba(255,255,255,.25)}
.avatar::before,.avatar::after{content:"";position:absolute;width:5px;height:10px;background:#fff;border-radius:3px;top:15px;transform:rotate(-45deg)}
.avatar::before{left:13px}.avatar::after{left:23px}.avatar.sm{width:34px;height:34px;border-radius:10px}
.avatar.sm::before,.avatar.sm::after{top:11px;height:8px;width:4px}.avatar.sm::before{left:10px}.avatar.sm::after{left:18px}
.vetos{font-size:14px;color:var(--mute);text-align:center}
.step{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.step span{flex:none;font-family:Sora;color:var(--acc);font-weight:700;white-space:nowrap}
.bot{border:1px solid var(--line);border-left:6px solid var(--c);border-radius:14px;padding:18px 18px 14px;margin:16px 0;background:var(--card)}
.bot-head{display:flex;gap:14px;align-items:center}.bot-head>div{flex:1}.sum{color:var(--mute);margin:2px 0 0;font-size:15px}
.done{font-size:14px;display:flex;gap:6px;align-items:center;white-space:nowrap;cursor:pointer}
.done input{width:20px;height:20px;accent-color:var(--c)}
.fields{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.fields li{display:grid;grid-template-columns:200px minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.lbl{font-size:14px;color:var(--mute)}.val small{display:block;color:var(--mute);font-size:14px}
.dot{display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--c);margin-right:8px;vertical-align:-2px}
button.cp{font:600 15px "Source Sans 3",sans-serif;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;white-space:nowrap}
button.cp.main{background:var(--c,var(--acc));border-color:transparent;color:#fff}
button.cp:focus-visible,summary:focus-visible,.done input:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
button.cp.ok{background:#16a34a;color:#fff;border-color:transparent}
details{margin-top:8px}summary{cursor:pointer;color:var(--mute);font-size:15px;min-height:32px;display:flex;align-items:center}
.msg{border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:14px 0;background:var(--card)}
.msg-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
.note{border-left:4px solid var(--acc);padding:10px 16px;background:var(--card);border-radius:0 12px 12px 0;margin:16px 0}
ul.check{padding-left:22px}ul.check li{margin:6px 0}
.progress{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:10px max(4vw,16px);font-size:15px;display:flex;gap:12px;align-items:center}
.bar{flex:1;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .3s}
@media (prefers-reduced-motion:reduce){.bar i{transition:none}}
@media(max-width:640px){.fields li{grid-template-columns:minmax(0,1fr) auto}.fields .lbl{grid-column:1/-1}
.row{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:16px}.bot-head{flex-wrap:wrap}}
</style></head><body>
<div class="progress"><span id="ptxt">0 de 6 agentes criados</span><div class="bar"><i id="pbar"></i></div></div>
<main class="wrap">
<h1>Montando o time do site da Óticas AVAM no OpenBot</h1>
<p class="lead">Siga na ordem. Cada campo tem botão de copiar: você clica, cola no OpenBot e marca como criado.</p>

<section class="org" aria-label="Hierarquia do time">
  <div class="top"><span class="pill">Celo · dono do produto</span><span class="stem"></span>
  <span class="pill foco">Orquestrador · Tech Lead</span></div>
  <div class="row">{{ORG}}</div>
  <p class="vetos">Os agentes falam só com o Orquestrador. Security e QA podem barrar uma entrega. Nada vai para produção sem o seu aprovado.</p>
</section>

<h2 class="step"><span>Passo 1</span> Antes de abrir o OpenBot</h2>
<ul class="check">
<li>Crie no GitHub o repositório <code>oticas-avam-site</code> e suba o material do projeto na pasta <code>materiais/</code> (logo em SVG se tiver, fotos reais das lojas, textos).</li>
<li>Suba também a pasta <code>docs/agentes/</code> que está dentro de <code>repo/</code> no pacote <code>avam-openbot.zip</code>. Ela tem as instruções completas: o prompt de cada agente no OpenBot é o resumo e manda ele ler esse arquivo antes de cada tarefa.</li>
<li>Em Settings › Branches, proteja a <code>main</code> exigindo Pull Request antes do merge.</li>
</ul>

<h2 class="step"><span>Passo 2</span> Criar os 6 agentes</h2>
<p>No OpenBot, clique em <b>+</b>, depois, para cada cartão abaixo:</p>
<ul class="check">
<li>Escolha a <b>cor</b> indicada (ajuda a reconhecer quem está falando).</li>
<li><b>Nome</b>: copie e cole.</li>
<li><b>Em que este agente deve ajudar?</b>: clique em <b>Copiar prompt</b> e cole o texto inteiro.</li>
<li><b>Modelo</b>: escolha o indicado. Se ele não aparecer na lista, use o mais forte disponível para Orquestrador e Security.</li>
<li>Clique em <b>Criar agente</b> e marque <b>Criado</b> aqui.</li>
</ul>
<div class="note"><b>Todos os prompts cabem no limite de 2.000 caracteres.</b> Confira se o texto colado termina com a linha do <code>HANDOFF</code>. O detalhe de cada papel fica no repositório, em <code>docs/agentes/</code>, por isso o passo 1 é obrigatório.</div>
{{CARDS}}

<h2 class="step"><span>Passo 3</span> Liberar ferramentas</h2>
<p>Em cada agente, conceda só as ferramentas listadas no cartão dele (linha <b>Ferramentas depois</b>). Menos acesso, menos risco: o Security, por exemplo, não precisa de permissão de escrita no código.</p>

<h2 class="step"><span>Passo 4</span> Juntar o time numa conversa</h2>
<p>Crie uma conversa em grupo chamada <b>AVAM | Site</b> com os 6 agentes. Se o seu OpenBot não tiver conversa em grupo, ou um agente não responder quando for chamado pelo nome, use o modo relé do passo 6.</p>

<h2 class="step"><span>Passo 5</span> Mensagens prontas para você mandar</h2>
<p>Use na ordem em que acontecerem. A primeira é o kickoff.</p>
{{MSGS}}

<h2 class="step"><span>Passo 6</span> Modo relé (plano B)</h2>
<p>O Orquestrador escreve a tarefa começando com <code>@NOME</code>. Você abre a conversa individual desse agente e cola a mensagem abaixo com a tarefa no meio. Depois, copia o <code>HANDOFF</code> que ele devolver e cola na conversa do Orquestrador.</p>
{{RELAY}}
</main>
<script>
{
  const store = {
    get(k){try{return localStorage.getItem(k)}catch(e){return null}},
    set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  };
  const boxes = [...document.querySelectorAll('.done input')];
  const ptxt = document.getElementById('ptxt'), pbar = document.getElementById('pbar');
  const update = () => {
    const n = boxes.filter(b => b.checked).length;
    ptxt.textContent = n + ' de ' + boxes.length + ' agentes criados';
    pbar.style.width = (n / boxes.length * 100) + '%';
  };
  boxes.forEach(b => {
    b.checked = store.get('avam-' + b.dataset.k) === '1';
    b.addEventListener('change', () => { store.set('avam-' + b.dataset.k, b.checked ? '1' : '0'); update(); });
  });
  update();

  const selectText = el => {
    const r = document.createRange(); r.selectNodeContents(el);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  };
  document.querySelectorAll('button.cp').forEach(btn => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.t);
      const label = btn.textContent;
      try {
        await navigator.clipboard.writeText(el.textContent);
        btn.textContent = 'Copiado'; btn.classList.add('ok');
      } catch (e) {
        const d = el.closest('details'); if (d) d.open = true;
        selectText(el); btn.textContent = 'Selecionado: Ctrl+C';
      }
      setTimeout(() => { btn.textContent = label; btn.classList.remove('ok'); }, 1800);
    });
  });
}
</script>
</body></html>
"""

if __name__ == "__main__":
    build()
