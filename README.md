# Nácar Estética: site modelo premium de clínica de estética

Site de uma página para clínica de estética (harmonização facial, bioestimuladores, limpeza de pele, laser e tratamentos corporais) com o conceito "gota de sérum": fundo petróleo profundo, nácar frio e um lima de sérum como única cor de destaque. No topo, uma gota líquida em 3D (three.js) fica na frente do título e refrata as letras de verdade; a superfície ondula sozinha, estica na direção do mouse e faz uma onda no clique ou toque. Com a rolagem, a pérola vira gota, cai e abre a página seguinte numa onda nácar. Os tratamentos se empilham como cartões, a faixa de nomes acelera com a rolagem, o guia de tratamento em três perguntas sugere um caminho e monta a mensagem do WhatsApp, e a primeira avaliação é um caminho que se desenha com uma gota andando nele. A clínica é fictícia: troque nome, textos, números e fotos pelos do seu cliente.

## Como abrir
Dê dois cliques no `index.html`. Não precisa instalar nada nem ter internet: fontes e bibliotecas (GSAP, ScrollTrigger, SplitText, Lenis e three.js) estão dentro das pastas `fonts/` e `vendor/`.

## O que trocar antes de publicar
1. `js/main.js`, bloco CONFIG no topo: número do WhatsApp (linha TROCAR), nome, horários de cada dia (alimentam o "Aberto agora" e o "hoje") e os caminhos do guia de tratamento (`guia`).
2. `index.html`: textos do topo, tratamentos, primeira avaliação, números da seção do espaço, depoimentos (são exemplos), endereço, telefone, dúvidas, rodapé (razão social, CNPJ e responsável técnica com CRM/CRBM), `canonical`, `og:image` com URL absoluta e os dois blocos JSON-LD (`MedicalClinic` e `FAQPage`; o FAQPage repete as dúvidas visíveis).
3. `img/`: troque as fotos de banco por fotos reais da clínica, mantendo os nomes (ou atualize o HTML). O `og.jpg` é a imagem de compartilhamento e o `perola.webp` é a gota parada para quem não tem WebGL.
4. Marca: o logo é o SVG no topo do `index.html` (o nome está em `<text>`) e o `favicon.svg`. A cor de destaque é `--lima` e o fundo escuro é `--petroleo`, no `css/estilo.css`.

## Publicar
Qualquer hospedagem estática serve (Vercel, Netlify, Cloudflare Pages, hospedagem comum): suba a pasta inteira.

Publicidade de estética segue regras dos conselhos (CFM, CRBM e afins): nada de promessa de resultado, nada de antes e depois de pacientes para vender, responsável técnica com registro no rodapé.

Para editar com IA, peça para ela ler o `AGENTS.md` antes. O `PROMPT.md` recria este modelo do zero em qualquer IA.
