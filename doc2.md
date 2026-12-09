# Documentação Técnica do Projeto

Jogo 2D top-down de quebra-cabeça e ação construído com **HTML5 Canvas** e **JavaScript puro (Vanilla JS)**, centrado na mecânica de alternância entre duas dimensões paralelas: **Mundo Amarelo (Dimensão A)** e **DreamWorld / Mundo Azul (Dimensão B)**.

---

## 1. Arquitetura e Estrutura de Arquivos

O projeto utiliza uma arquitetura modular sem frameworks, carregada sequencialmente via `<script>` no `index.html`. A separação de responsabilidades segue o fluxo:

| Arquivo | Responsabilidade Principal |
| :--- | :--- |
| `js/main.js` | Game loop (`requestAnimationFrame`), máquina de estados global (`GAME_STATE`), captura de inputs (teclado/mouse), controle de transição (fade), inicialização de fases e ciclo de renderização. |
| `js/camera.js` | Classe `Camera` responsável por centralizar a visualização no jogador, aplicar limites de borda (*clamping*) e gerenciar o efeito de tremor (*screen shake*). |
| `js/entities.js` | Hierarquia de entidades (`Entity`, `Player`, `Enemy`), sistema de física/movimento, combate com espada, IA de inimigos e gerenciador de partículas/explosões. |
| `js/levels.js` | Singleton `LevelManager` para carregamento assíncrono de JSONs, troca de paletas em memória (*palette swapping*), detecção de colisão AABB, gatilhos, objetos interativos e sufocamento. |
| `js/sound.js` | Singleton `SoundManager` para controle da trilha sonora em camadas sincronizadas e disparos de efeitos sonoros (SFX). |
| `js/ui.js` | Singleton `UI` para renderização do menu inicial, HUD (corações de vida e contador de gemas), dicas contextuais de proximidade e telas de derrota/vitória. |
| `levels/faseX.json` | Arquivos de definição de mapa exportados pelo editor, contendo grids de caracteres, metadados de blocos, entidades, rotas e conexões entre objetos interativos. |

---

## 2. Game Loop e Máquina de Estados (`main.js`)

O ciclo principal roda através de `gameLoop(timestamp)` utilizando `requestAnimationFrame`:

1. **Cálculo de `deltaTime`:** Mede o tempo decorrido entre frames em segundos. Possui uma trava máxima de `0.05s` (`Math.min(..., 0.05)`) para impedir saltos físicos ou atravessamento de paredes caso a aba perca foco ou ocorra queda de FPS.
2. **Estados do Jogo (`GAME_STATE`):**
   * `MENU`: Renderiza a tela inicial e captura cliques nos botões de iniciar e alternar modo de controle.
   * `FADING`: Transição suave com sobreposição preta (`alpha` indo de `0 -> 1` e `1 -> 0` em `FADE_TIME = 0.5s`) usada ao iniciar o jogo ou reiniciar após a morte.
   * `PLAYING`: Executa a atualização física de entidades, inimigos, placas de pressão, partículas, câmera e combate.
   * `PAUSED`: Congela as atualizações lógicas mantendo o último frame renderizado sob uma camada translúcida.
   * `DEAD`: Ativado após um atraso (`DEATH_DELAY = 0.8s`) da morte do jogador, permitindo visualizar a explosão de partículas antes de exibir a tela de reinício (`KeyR` ou clique).
   * `VICTORY`: Exibido ao atravessar o portão final da última fase (`totalLevels`).

---

## 3. Sistema de Renderização, Câmera e Paletas

### 3.1. Troca Dinâmica de Paleta (*Palette Swapping*)
* **Decisão Técnica:** Os sprites dos tiles (`16x16px`, escalados 3x para `renderTileSize = 48px`) são armazenados em escala de cinza.
* **Funcionamento (`LevelManager.processPalette`):** Ao carregar uma fase, cada sprite único é desenhado em um `<canvas>` temporário fora da tela (*offscreen*). O código lê os pixels via `getImageData()`, ignora pixels transparentes (`alpha === 0`) e compara cada pixel com os tons-chave definidos em `PALETTES.yellow` e `PALETTES.blue` usando distância cromática com tolerância de `15` unidades.
* **Cache:** As versões coloridas resultantes são salvas em `tileCache.yellow` e `tileCache.blue`. Durante o gameplay, o `drawMap` apenas copia os canvases pré-processados, garantindo `60 FPS` constantes e troca dimensional instantânea sem custo de processamento por frame.

### 3.2. Animação Assíncrona de Tiles (`getAnimationFrame`)
Tiles decorativos com propriedade `frames` no JSON calculam seu quadro atual usando `performance.now() / 1000`. A duração de cada frame e o atraso inicial (*offset*) são derivados matematicamente das coordenadas `(x, y)` do tile no grid, evitando que elementos idênticos (como folhas ou grama) animem de forma artificialmente sincronizada.

### 3.3. Câmera e Screen Shake (`camera.js` & `main.js`)
* `camera.update()` mantém o centro do jogador no meio da viewport (`900x700`), aplicando `Math.min/Math.max` para impedir que a câmera exiba áreas vazias fora dos limites `WORLD.width` e `WORLD.height`.
* Quando `camera.shakeTimer > 0` (ativado ao receber dano, atingir inimigos ou na morte), o `draw()` desloca o contexto (`ctx.translate`) aleatoriamente dentro de `shakeStrength` (6px), aplicando um segundo *clamping* nas coordenadas `viewX` e `viewY` para evitar bordas brancas nas extremidades do mapa.

---

## 4. Hierarquia de Entidades e Física (`entities.js`)

### 4.1. Classe Base `Entity`
Centraliza propriedades e comportamentos compartilhados entre o jogador e os inimigos:
* **Hitbox Reduzida (`getBoundingBox`):** Retorna uma caixa de colisão alinhada aos pés da entidade (`60%` da largura e `30%` da altura). Isso permite que a parte superior do sprite (cabeça/tronco) sobreponha visualmente o topo das paredes, criando profundidade em perspectiva 2.5D top-down.
* **Movimento Separado por Eixo (`moveWithCollision`):** Calcula e valida a colisão AABB no eixo `X` primeiro e depois no eixo `Y`. Isso permite que a entidade deslize suavemente ao encostar diagonalmente em uma parede em vez de travar.
* **Feedback de Dano (`flashTimer`):** Controla o tempo em que o sprite é renderizado totalmente branco usando `ctx.filter = 'brightness(0) invert(1)'`.

### 4.2. Jogador (`Player`)
* **Atributos Vitais:** Inicia com `5 HP` (`maxHp = 5`). Possui cooldown de dano de `1.0s` (`hitCooldownTimer`) para evitar perda instantânea de vida em contatos contínuos, além de regeneração passiva de `+1 HP` a cada `20.0s` (`regeneraTimer`) quando ferido.
* **Troca Dimensional (`trySwitchDimension`):** Possui recarga de `0.5s` (`DIMENSION_SWITCH_COOLDOWN`) para evitar alternâncias acidentais em sequência.
* **Combate com Espada (`aimAt`, `attack`, `drawSword`, `drawSlash`):**
  * A mira (`aimAngle`) é calculada continuamente via `Math.atan2` entre o centro do jogador e a posição do cursor convertida para coordenadas do mundo (`mouse.screenX + camera.x`).
  * Quando `Math.sin(aimAngle) < 0` (mirando para cima), a espada é desenhada antes do sprite do jogador para ficar visualmente atrás do corpo.
  * Ao atacar (`attack()`), a espada executa uma rotação de arco (`SWORD_SWING = 1.2 rad`) durante `SWORD_ATTACK_TIME = 0.2s`, invertendo o lado do golpe (`swordSide` alterna entre `1` e `-1`) a cada clique.
  * O efeito visual de corte (`slash.png`, spritesheet vertical de 4 frames de `32x16`) é rotacionado conforme `slashAngle` e espelhado horizontalmente (`ctx.scale(this.swordSide, 1)`) para acompanhar o sentido do golpe.
  * A detecção de acerto (`isEnemyInSwordArc`) verifica se o inimigo está na dimensão ativa, dentro do raio de alcance (`0.2 * size` até `1.5 * size + enemy.size / 2`) e dentro da abertura angular `SWORD_SWING`. Ao acertar, aplica `1` de dano e vetor de repulsão (*knockback*).

### 4.3. Inimigos (`Enemy`)
Todos os inimigos respeitam a regra de **Save-State Dimensional**: se `dimension` for `'yellow'` ou `'blue'` e o jogador estiver na dimensão oposta, o inimigo congela completamente (não atualiza IA, não colide e não é desenhado).

* **Tipos e Atributos (`statsByType`):**
  * `stalker`: `3 HP`, `1 ATK`, velocidade base `150`.
  * `charger`: `8 HP`, `2 ATK`, velocidade base `150` (multiplica por `4x` na investida).
* **Máquina de Estados do `stalker`:**
  * `patrolling`: Alterna linearmente entre `patrolStart` e `patrolEnd` (definidos no JSON) a `60%` da velocidade.
  * `chasing`: Ativado quando o jogador entra em `detectionRadius` (`200px`). Persegue diretamente o centro do jogador.
  * `returning`: Ativado quando o jogador sai do raio de detecção; retorna até `patrolStart` antes de retomar a patrulha.
* **Máquina de Estados do `charger`:**
  * `patrolling`: Patrulha continuamente em linha reta (horizontal ou vertical, inferida pela orientação da rota no JSON) invertendo o vetor `moveDir` ao colidir com paredes.
  * `lock`: Ao detectar o jogador, trava no lugar por `1.0s`, exibe o ícone de alerta (`warning.png`) acima da cabeça e fixa o vetor de direção `rushDir`.
  * `rush`: Dispara em alta velocidade (`speed * 4`) na direção travada. Durante este estado, o callback `breakCrackAtCollision` verifica colisões com tiles de glifo `crack` (`r`), substituindo-os por chão e tocando `wall_break`. Ao colidir com qualquer parede sólida, transita para `stunned`.
  * `stunned`: Permanece imóvel por `2.5s` antes de retornar ao estado `patrolling`.
* **Knockback e Morte (`takeDamage`, `isDying`):** Ao sofrer dano, recebe impulso (`knockbackSpeed = 900`) que desacelera por atrito a cada frame. Se o HP zerar, entra no estado `isDying` (mantendo o flash branco durante o recuo) e só dispara a explosão de partículas e remoção (`isAlive = false`) quando a velocidade do empurrão cai abaixo de `50`.

### 4.4. Sistema de Partículas e Explosões (`spawnExplosion`, `drawParticles`)
* **Pré-processamento:** Ao carregar `assets/particle.png` (círculo de `8x8` centralizado em `32x32`), o sistema gera em memória 16 variações de `<canvas>` (`1px` a `16px`) para evitar redimensionamento em tempo real.
* **Comportamento:** Usado na morte do jogador e dos inimigos. Instancia um núcleo central de `16px` (`life = 0.1s`) e 10 fragmentos menores (`2px` a `8px`) lançados em ângulos aleatórios (`100` a `300 px/s`) com desaceleração contínua.
* **Alinhamento Pixel-Art:** Na renderização, as coordenadas de cada partícula são arredondadas para múltiplos de `PARTICLE_PIXEL = 3`, mantendo a estética alinhada à grade dos tiles.

---

## 5. Colisões, Gatilhos e Interações (`levels.js`)

### 5.1. Colisão com o Mapa (`checkMapCollision`)
Converte a bounding box da entidade em índices de matriz (`startTileX..endTileX`, `startTileY..endTileY`), testando apenas os tiles adjacentes. Considera como intransponíveis os blocos cuja categoria no JSON seja `'solid'` ou `'void'`.

### 5.2. Gatilhos Automáticos (`checkAutoTriggers`)
Executado continuamente durante o movimento:
* `spikes` (`^`): Causa `1` de dano por contato (controlado pelo cooldown de `1s` no jogador e `spikeDamageTimer` nos inimigos).
* `gem` (`k`): Substitui o tile por chão, incrementa `player.crystalCount` e toca `gem_collect`. Ao atingir `TOTAL_GEMS` (5), executa `openFinalGate()`, convertendo todos os `final_gate` (`D`) em `open_final_gate` (`~`) em ambas as dimensões.
* `open_final_gate` (`~`): Dispara `advanceToNextLevel()`, carregando `fase{N+1}.json` ou ativando `GAME_STATE.VICTORY`.

### 5.3. Interação Manual e Objetos Vinculados (`objetosInterativos`)
* **Alavancas (`lever` / `C`):** Ativadas pela tecla `E` (`checkManualInteraction` com alcance expandido de `24px`). Busca no array `objetosInterativos` do JSON a entrada correspondente à coordenada e dimensão atual, alternando os tiles do `alvo` (`gate` <-> `open_gate`) nas dimensões configuradas. O sprite da alavanca ativada é renderizado espelhado horizontalmente (`ctx.scale(-1, 1)`).
* **Placas de Pressão (`plate` / `c`):** Atualizadas a cada frame em `updatePressurePlateTargets`, verificando se a hitbox do jogador ou de qualquer inimigo ativo está sobre a placa. Mantém o portão alvo aberto enquanto pressionada e inicia a contagem regressiva `release_time` (definida no JSON) quando desocupada.
* **Espada (`sword` / `S`):** Coletada com a tecla `E`. Ativa `player.hasSword = true` e remove o sprite da espada tanto da `dimensaoA` quanto da `dimensaoB`.
* **Dicas de Proximidade (`getNearbyGateHint`):** Ao se aproximar de um `gate` ou `final_gate` fechado, exibe balões informativos indicando a necessidade de uma alavanca ou das gemas.

### 5.4. Sufocamento Dimensional (`suffocation`)
Executado no `update` do `Player` e de cada `Enemy`. Verifica se a bounding box da entidade está sobrepondo algum tile `'solid'` ou `'void'` na dimensão ativa (cenário que ocorre quando o jogador troca de dimensão enquanto ele ou um inimigo ocupa um espaço que é parede no outro mundo). A penalidade é **eliminação imediata**: `player.die()` para o jogador ou `enemy.takeDamage(enemy.hp)` para inimigos.

---

## 6. Sistema de Áudio (`sound.js`)

O `SoundManager` gerencia dois subsistemas distintos:

1. **Música de Fundo Adaptativa (`backMusic` e `backDrums`):**
   * Ambas as faixas (`bgm_base.mp3` e `bgm_drums.mp3`) iniciam juntas em loop no momento em que o jogador clica em *Play* (contornando políticas de bloqueio de *autoplay* dos navegadores).
   * `backDrums` inicia com `volume = 0`. Ao alternar para o DreamWorld (`swapDimensionMusic(true)`), seu volume sobe para `bgmVolume`, adicionando a camada de percussão em sincronia exata com a melodia base.
2. **Efeitos Sonoros Polifônicos (`sfx`):**
   * Suporta mapeamento único (ex: `'blink'`) ou arrays de variação (ex: `'sword_hit'` sorteia aleatoriamente entre `hit1`, `hit2` e `hit3`).
   * Utiliza `sound.cloneNode().play()` a cada disparo, permitindo que múltiplos efeitos sonoros iguais (como golpes rápidos ou coleta sequencial de gemas) sejam reproduzidos simultaneamente sem cortar o áudio anterior.

---

## 7. Especificação do Formato de Fase (`levels/faseX.json`)

Os mapas são estruturados em JSON com o seguinte esquema:

* `largura` / `altura`: Dimensões do grid em número de tiles.
* `blocos`: Dicionário que mapeia cada caractere ASCII (`char`) para um `glifo` (nome do arquivo PNG em `assets/tiles/`), `categoria` (`floor`, `solid`, `void`, `hazard`, `object`), `cor` (fallback visual) e `frames` opcional para tiles animados.
* `dimensaoA` / `dimensaoB`: Arrays de strings representando as matrizes de caracteres do Mundo Amarelo e Mundo Azul.
* `entidades`: Lista de spawns contendo `tipo` (`player`, `chaser`, `patrol`, `charger`), coordenadas iniciais `(x, y)`, array `rota` (pontos de patrulha) e `soExisteEm` (`"A"`, `"B"` ou `null` para ambas).
* `objetosInterativos`: Define vínculos lógicos por `uid` entre gatilhos (`lever`, `plate`) e alvos (`gate`), especificando `dimensoes` afetadas, coordenadas `tiles` do portão e `release_time` para placas temporizadas.