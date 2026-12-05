# Nimesha

Nimesha é um jogo 2D executado no navegador, usando Canvas e JavaScript puro.

### Detalhamento dos Módulos Core:

- **`index.html`**: Configura a área de exibição do Canvas (`900x700` px) e carrega os scripts em sua ordem exata de dependência (`entities.js` $\rightarrow$ `levels.js` $\rightarrow$ `ui.js` $\rightarrow$ `main.js`).
- **`js/entities.js`**: Contém a lógica física e comportamental do jogador e dos inimigos (patrulha, detecção por raio e perseguição).
- **`js/levels.js` (`LevelManager`)**: Responsável por efetuar o `fetch` dos arquivos de fase (`faseX.json`), processar a troca dinâmica de cores em memória (*Palette Swapping*), armazenar em cache os sprites e resolver colisões por grade.
- **`js/ui.js` (`UI`)**: Renderiza a interface sobre o Canvas, incluindo botões interativos da tela inicial, navegação de telas, avisos de pause e efeitos de transição por esmaecimento (*Fade*).
- **`js/main.js`**: Gerencia o *Game Loop* com delta time de quadro, gerencia os estados do jogo (`GAME_STATE`) e converte entradas de teclado/mouse para o mundo.

## Controles
| Teclas | Ação |
| --- | --- |
| `W`, `A`, `S`, `D` | Move o personagem para cima, esquerda, baixo e direita |
| `Espaço` | Alterna entre as dimensões Acordada e DreamWorld |
| `P` | Pausa ou retoma o jogo |

O movimento diagonal é normalizado, então andar na diagonal não aumenta a velocidade. O jogo também limpa as teclas pressionadas quando a janela perde o foco.

O cursor e os cliques no Canvas são convertidos para coordenadas do mundo e armazenados, mas ainda não acionam nenhuma mecânica.

## Mundo e câmera
- O mundo padrão mede **2000 × 1500** px.
- O tamanho do mundo vem do JSON da fase carregada: largura e altura em tiles são multiplicadas pelo tamanho de renderização de **48 × 48** pixels.
- O Canvas principal mede **900 × 700** pixels.
- O personagem começa no centro horizontal, perto da borda inferior do mundo.
- A câmera acompanha o personagem e é limitada pelas bordas do mapa para não mostrar áreas fora do mundo.

## Sistema de Dimensões e Troca de Estado
Pressionar `Espaço` alterna a dimensão ativa enquanto o jogo está em andamento. Isso troca o terreno e determina quais inimigos são desenhados e atualizados.
- A variável global `isDreamWorld` (`boolean`) define qual dimensão está visível.
- O `LevelManager.drawMap()` renderiza a matriz de blocos da dimensão correspondente (`dimensaoA` para Amarelo, `dimensaoB` para Azul).
- Inimigos Monodimensionais (`'yellow'` ou `'blue'`) congelam suas posições e deixam de ser desenhados e atualizados se o jogador estiver no plano oposto. 

## Personagem
- O personagem é um quadrado branco de **45 × 45** unidades, com velocidade de **230** pixels por segundo. Sua posição é limitada ao tamanho do mundo.
- A caixa de colisão cobre somente a região dos pés (metade do sprite), com 60% da largura e 30% da altura, centralizada horizontalmente e alinhada a base, permitindo que a parte superior sobreponha visualmente as paredes.

## Inimigos
Cada inimigo tem um ponto inicial e um ponto final de patrulha. Ele se move em linha reta entre esses pontos e inverte a direção ao chegar a cada extremidade. Os pontos podem formar uma rota horizontal, vertical ou diagonal.

Quando o personagem entra no raio de detecção, o inimigo o persegue. Se o personagem sair desse raio, o inimigo retorna ao ponto inicial e retoma a patrulha. Inimigos de uma única dimensão ficam congelados e não são desenhados enquanto a outra dimensão está ativa; inimigos Duodimensionais funcionam nas duas.

Atributos base definidos no construtor:
- `stalker`: 3 HP, ataque 1 e velocidade 150.
- `charger`: 3 HP, ataque 2 e velocidade 80.

A velocidade não depende da velocidade do jogador. O stalker patrulha a 60% da velocidade base e usa a velocidade completa ao perseguir ou retornar; o charger patrulha na velocidade base e investe a 2,5 vezes essa velocidade.

As rotas são definidas ao criar um `Enemy`, passando os pontos, dimensão, tipo e configurações opcionais:

```js
new Enemy(
    { x: 600, y: 1200 },
    { x: 900, y: 1200 },
    'yellow',
    'stalker',
    { detectionRadius: 180 }
);
```

As configurações opcionais incluem `size` (padrão `35`) e `detectionRadius` (padrão `200`).

## Fases
- `js/levels.js` carrega `levels/fase1.json` no início do jogo. O mapa é uma grade de caracteres: `legenda` associa cada caractere ao nome do item, e `blocos` define sua categoria, cor e arquivo de imagem (`glifo`), como r, #, d, ., w.
- `objetosInterativos` registra instâncias de alavancas, placas e objetos-alvo com `uid`; alavancas e placas apontam para um alvo específico por meio de `alvo`. O alvo define `glifoAtivado` e os tiles/dimensões que mudam; alavancas mantêm os gates comuns abertos e placas os mantêm abertos enquanto pressionadas.
- Coletar `TOTAL_GEMS` (5) gemas muda o tile `final_gate` para `open_final_gate`; atravessá-lo carrega `levels/fase{n}.json` para a próxima fase. A última fase configurada não avança.

## Processamento de Tiles (Palette Swapping)
- Os tiles são carregados uma vez por glifo e guardados em cache nas versões amarela e azul.
- Todos os assets são criados em escala de cinza, seguindo uma paleta cinza de 6 cores. Estas são desenhados em um Canvas fora da tela, e o script inspeciona a matriz de pixels via `getImageData()`.
- Para cada cor de cinza, o `processPalette` troca as cores da imagem usando as paletas definidas em `js/levels.js`, preservando pixels totalmente transparentes.
- Para evitar falhas por compressão, o algoritmo utiliza **Distância Cromática Euclidiana** de até 15 tons para aceitar pequenas variações nos tons de cinza.

## Colisões
- A colisão usa caixas AABB (Axis-Aligned Bounding Box) para a detecção prévia por previsão: para cada movimento, o código gera uma caixa delimitadora da posição futura esperada.
- Em vez de testar o mundo inteiro, o checkMapCollision() converte a caixa informada nos indices da matriz de tiles mais proximos (max 2x2 blocos).
- Blocos `solid` e `void` bloqueiam o movimento; qualquer entidade sobreposta a um bloco `void` morre por sufocamento.

## Pausa
Ao pressionar `P`, o movimento e a atualização dos inimigos são suspensos. O Canvas exibe uma sobreposição de pausa e a instrução para retomar. Pressionar `P` novamente continua o jogo.

## Arquivos e recursos
- `index.html`: cria o Canvas do jogo e carrega os scripts.
- `js/entities.js`: implementa o personagem e os inimigos.
- `js/main.js`: configura o mundo e a câmera, carrega as texturas, controla entradas e executa o loop do jogo.

# EM DESENVOLVIMENTO
Ainda não há sistema de fases, itens, combate ou vida implementados. A interface atual se limita às instruções de controle e ao estado de pausa desenhados no Canvas.
