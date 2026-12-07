# Instruções para agentes de IA

Site one-page de clínica de estética (fictícia "Nácar Estética", Belvedere, Monte Claro - MG) com o conceito "gota de sérum": petróleo profundo, nácar frio e lima de sérum como única cor de destaque; a gota líquida em 3D que refrata o título é a assinatura. HTML, CSS e JavaScript puros, **sem framework, sem build, sem CDN e sem `type="module"`**. Abre direto do arquivo (file://). Bibliotecas locais em `vendor/`: GSAP 3.13 + ScrollTrigger + SplitText, Lenis 1.3 e three.js r170 (build IIFE enxuta que expõe `window.THREE`, só com as classes usadas, incluindo `RoomEnvironment`).

## Onde fica cada coisa
- `index.html`: conteúdo e SEO (title, description, canonical, Open Graph, JSON-LD `MedicalClinic` e `FAQPage`; o FAQPage tem que espelhar as dúvidas visíveis). No topo do `<body>` ficam o gradiente `#g-nacar` (logo) e os ícones SVG `#i-wa`, `#i-seta`, `#i-gota`. Script inline no `<head>` coloca `js`, `calmo` (prefers-reduced-motion) e `pronto` (segurança de 2,5 s).
- `css/estilo.css`: tokens no `:root` (`--petroleo #0C1A1A`, `--petroleo-2 #12302E`, `--petroleo-3 #1C4340`, `--nacar #E8ECE8`, `--nacar-2 #DCE3DE`, `--branco #F5F7F3`, `--cinza #455552`, `--claro-2 #A9BAB5` texto secundário no escuro, `--lima #D5EB78`, `--musgo #4C5F12`). Fontes auto-hospedadas em `fonts/`: Zodiak 300 e 300 itálico (títulos; ênfase sempre em itálico da mesma família) e General Sans 400/500/600 (texto). Raios: botões em pílula, cartões 28 px, fotos 24 px, fotos dos tratamentos em forma de gota/arco. Estados que dependem do GSAP ficam sob `.anim`; sem JS ou com movimento reduzido tudo fica visível em fluxo normal.
- `js/main.js`: bloco `CONFIG` (WhatsApp, nome, horários, `guia` com título, texto e passos por incômodo e tempo de recuperação, `rotulos` com os textos usados na mensagem). Depois: links `[data-wa]` (mensagem em `data-msg`), horário de hoje e "Aberto agora", menu do celular (Esc, `inert`), guia de tratamento (3 etapas, avanço automático, rótulo ao vivo, link do WhatsApp só ativo no fim), depoimentos, topo que troca de cor conforme a seção (`data-tema="claro|escuro"`) e some ao descer, e o movimento (Lenis; topo fixado em que a gota vira gota e cai e a `.hero__onda` abre em círculo; palavras do manifesto acendendo; paralaxe; títulos com SplitText; pilha de cartões com `position: sticky`; faixa que acelera com a rolagem; caminho SVG da primeira avaliação com a gota andando; bento com máscara; contadores; borda líquida da chamada final; cursor, botões magnéticos e inclinação 3D só com mouse).
- `js/perola3d.js`: carrega `vendor/three.min.js` só depois da página pronta e da entrada do título. Monta uma esfera por código e deforma no vertex shader (ruído simplex, puxão na direção do ponteiro, onda no clique, morfose pérola -> gota pela rolagem `window.NACAR_rolagem`), com normais recalculadas no shader. Material `MeshPhysicalMaterial` com transmissão, iridescência e clearcoat; reflexo pelo `RoomEnvironment` pré-filtrado com PMREM. Atrás da gota há um plano com o título redesenhado num canvas a partir do próprio h1 (cada `[data-pinta]` é medido e pintado na cor do atributo), por isso a gota refrata as letras; quando a cena está pronta o hero ganha `.vivo` e o h1 fica transparente (continua no HTML para SEO e leitores de tela). O lugar e o tamanho da gota vêm de `[data-gota-lugar]` no CSS. Pausa fora da tela, com a aba escondida e quando a onda cobre o topo. Sem WebGL, mostra `img/perola.webp`; com movimento reduzido, desenha um quadro parado.

## Mapa das seções
| # | Seção | Seletor |
|---|---|---|
| 1 | Topo + menu do celular | `header.topo`, `#menu` |
| 2 | Topo da página (gota 3D na frente do título, onda que abre a próxima seção) | `section.hero#inicio` (`.hero__fixo`, `[data-perola]`, `[data-pinta]`, `[data-gota-lugar]`, `.hero__onda`) |
| 3 | Manifesto (palavras acendem com a rolagem, duas fotos em paralaxe) | `section.manifesto#clinica` (`[data-palavras]`, `[data-paralaxe]`) |
| 4 | Tratamentos (pilha de 5 cartões) | `section.trat#tratamentos` (`.carta`, cor de fundo em `style="--c:..."`) |
| 5 | Faixa de tratamentos (única marquee) | `.faixa` (`[data-faixa]`) |
| 6 | Guia de tratamento | `section.guia#guia` (`[data-guia]`, `.rotulo`) |
| 7 | Primeira avaliação (caminho desenhado) | `section.aval#avaliacao` (`[data-caminho]`, `[data-gota-trilha]`, `.passo`) |
| 8 | O espaço (grade irregular com números) | `section.casa` (`.bento`, `[data-conta]`) |
| 9 | Depoimentos (troca com máscara) | `section.vozes` (`[data-vozes]`) |
| 10 | Visita e dúvidas | `section.visita#visita` (`[data-horas]`, `[data-aberto]`, `.duvida`) |
| 11 | Chamada final + rodapé | `section.final` (`[data-borda]`), `footer.rodape` |

## Regras
1. Responsivo: confira em 360, 390, 768, 1024 e 1440 px. Nada pode criar rolagem horizontal (`overflow-x: clip` em `html` e `body`). No celular (até 860 px) os cartões de tratamento ficam em fluxo normal, sem pilha.
2. Título do topo: cada pedaço é um `<span data-pinta="cor">` numa linha só (`white-space: nowrap`). Ao trocar o texto, confira se cabe na largura em 390 px (a fonte é 15vw no celular); se precisar de mais linhas, crie outro `.hero__l` com posição no CSS. A cor desenhada no 3D vem do `data-pinta`.
3. Acessibilidade: skip link, `aria-labelledby` nas seções, opções do guia como `radio` reais dentro de `fieldset`/`legend`, rótulo com `aria-live`, foco visível, alvos de 44 px, campos com 16 px, alt em toda foto com conteúdo, `prefers-reduced-motion` respeitado (sem Lenis, sem GSAP, gota parada).
4. Conteúdo visível sem animação: o HTML traz os números finais e todo o texto; o GSAP só anima "a partir de". Não coloque `transition` em `transform` de elementos que o GSAP anima.
5. Tratamento novo: copie um `<article class="carta">` (ajuste `--c`, `id`/`aria-labelledby`, textos, foto, ícone e `data-msg`). Mantenha a última carta escura para emendar com a faixa e o guia.
6. Guia: para mudar um caminho, edite `CONFIG.guia` (a chave é o `value` do radio "incomodo"; `passos` tem uma lista para cada tempo de recuperação). Não prometa resultado; o rótulo deixa claro que não é diagnóstico.
7. Horários: se mudar, atualize `CONFIG.horarios`, a lista `[data-horas]` e o JSON-LD.
8. WhatsApp só no `CONFIG` do `js/main.js`; telefone em `tel:` no HTML. Nome da clínica sempre em texto (title, h1, logo em `<text>`, rodapé, JSON-LD). Ícones só em SVG ou Thiings; nada de emoji.
9. Imagens novas: nunca por cima de texto e sem marca ou logo legível; WebP até 300 KB, com `width`/`height` e `loading="lazy"`. Registre a origem em `CREDITOS.md`. Nada de antes e depois de pacientes, nada de foto que identifique paciente sem autorização por escrito; depoimentos reais só com autorização.
10. Manter "Ícones 3D: thiings.co", "Responsável técnica: CRM/CRBM ..." e o crédito discreto "Modelo do Hub Sites com IA" no rodapé, a menos que o dono do site peça para tirar o último.
11. Para mudar a gota, mexa em `deforma()` (GLSL) e no material em `js/perola3d.js`; para o tamanho e o lugar, em `.hero__lugar` no CSS (desktop e celular).
