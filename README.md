# NIMESHA

![Menu](assets/imgs_readme/menu.png)
<p align="center">
  <a href="https://marcusfonseca15.github.io/nimesha/" target="_blank">
    <img src="https://img.shields.io/badge/%E2%96%B6%20JOGAR%20AGORA-155dfc" />
  </a>
</p>

**Integrantes:** Marcus Fonsêca e Gustavo Oliveira

## Descrição

Nimesha é um jogo 2D de puzzle e ação executado no navegador. O jogador percorre fases organizadas em duas dimensões, alterna entre elas para superar obstáculos, interage com objetos, coleta gemas e enfrenta inimigos. A aplicação foi desenvolvida com HTML, CSS e JavaScript, utilizando a API Canvas 2D para renderização.

## Instruções de uso

| Entrada | Ação |
| --- | --- |
| `W`, `A`, `S`, `D` | Movimentar o personagem |
| `Espaço` | Alternar entre as dimensões |
| `E` | Interagir com objetos próximos |
| Movimento do mouse | Mirar a espada |
| Clique do mouse | Cortar com espada |
| `P` | Pausar ou retomar |
| `R` | Reiniciar após morrer |

O botão **Options** alterna o texto indicativo entre “Espaço” e “Piscar (Webcam)”;


| | |
| :---: | :---: |
| ![Menu](assets/imgs_readme/interact-and-gem.png) | ![Menu](assets/imgs_readme/lever.png) |
| ![Menu](assets/imgs_readme/attack-enemy.png) | ![Menu](assets/imgs_readme/blue-spikes.png) |


## Recursos da API Canvas utilizados

- **Canvas e contexto 2D:** elemento de desenho de 900 × 700 pixels e obtenção do contexto principal; também há um canvas fora da tela para processar paletas. [`index.html:31`](index.html#L31), [`js/main.js:2-3`](js/main.js#L2), [`js/levels.js:210-212`](js/levels.js#L210)

- **Limpeza e atualização do quadro:** `clearRect` limpa a tela e `requestAnimationFrame` agenda o loop de renderização. [`js/main.js:108`](js/main.js#L108), [`js/main.js:282`](js/main.js#L282)

- **Desenho de imagens e pixel art:** `drawImage` apresenta sprites, tiles e elementos da interface; `imageSmoothingEnabled` preserva a nitidez dos pixels. [`js/entities.js:345-363`](js/entities.js#L345), [`js/levels.js:874-900`](js/levels.js#L874), [`js/ui.js:240-242`](js/ui.js#L240)

- **Formas e texto:** retângulos, caminhos Bézier, preenchimentos, contornos e texto são usados na interface e nas telas de estado. [`js/ui.js:46-76`](js/ui.js#L46), [`js/ui.js:137-190`](js/ui.js#L137), [`js/main.js:181-183`](js/main.js#L181)

- **Transformações e estado gráfico:** `translate`, `scale` e `rotate` posicionam a câmera e orientam sprites; `save`/`restore` isolam transformações e estilos. [`js/main.js:111-132`](js/main.js#L111), [`js/entities.js:355-392`](js/entities.js#L355), [`js/levels.js:895-898`](js/levels.js#L895)

- **Manipulação de pixels e transparência:** `getImageData`/`putImageData` permitem a troca de paleta dos tiles; `globalAlpha` controla a opacidade da tela de morte. [`js/levels.js:215`](js/levels.js#L215), [`js/levels.js:261`](js/levels.js#L261), [`js/ui.js:163-175`](js/ui.js#L163)
