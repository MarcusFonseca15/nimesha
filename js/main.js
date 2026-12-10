//inicialização da tela
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const GAME_STATE = Object.freeze({
    MENU: 'menu',
    FADING: 'transicao',
    PLAYING: 'jogando',
    PAUSED: 'pausado',
    DEAD: 'morto',
    VICTORY: 'vitoria'
});

//Mostrar menu
const SHOW_START_SCREEN = true;

//ESTADO DA DIMENSÃO (FALSE = AMARELO, TRUE = AZUL)
let isDreamWorld = false;

let gameState = SHOW_START_SCREEN ? GAME_STATE.MENU : GAME_STATE.PLAYING;
let lastFrameTime = null;

let configInput = 'space';

const keys = Object.create(null);
const mouse = { x: 0, y: 0, screenX: -1, screenY: -1, clicked: false };

let activeButtons = {};

//FADE do menu pro jogo
const FADE_TIME = 0.5; //tempo de cada metade do fade
let fadeTimer = 0;

//tempo das particulas na tela antes de escurecer pro restart
const DEATH_DELAY = 0.8;
let deathTimer = 0;

//piscada ao trocar de dimensão, -1 = nao ta piscando
let blinkTimer = -1;

//Configuraçao do MUNDO do jogo (TAMANHO DO MAPA)
const WORLD = {
    width: 2000,
    height: 1500
}

function setWorldSize(newWidth, newHeight) {
    WORLD.width = newWidth;
    WORLD.height = newHeight;
}

const camera = new Camera(canvas.width, canvas.height);

//Carregamento do Spritesheet do Player
const playerImage = new Image();
playerImage.src = 'assets/player-sheet.png';

//inicializa player no meio e embaixo do mundo
const player = new Player(0, 0);
player.image = playerImage;

//Sprite da espada e do slash
const swordImage = new Image();
swordImage.src = 'assets/sword.png';
player.swordImage = swordImage;

const slashImage = new Image();
slashImage.src = 'assets/slash.png';
player.slashImage = slashImage;
player.x = (WORLD.width - player.size) / 2;
player.y = WORLD.height - player.size;
camera.update(player, WORLD.width, WORLD.height);

const enemies = [];

//------------CARREGAR FASE (JSON) ---------------
function loadLevelNumber(levelNum) {
    return LevelManager.loadLevelByIndex(levelNum, () => {
        console.log(`Fase ${levelNum} carregada`);
    }).then(levelInfo => {
        //ajusta mundo baseado na fase
        setWorldSize(levelInfo.width, levelInfo.height);

        player.x = levelInfo.spawnX;
        player.y = levelInfo.spawnY;

        enemies.splice(0, enemies.length, ...levelInfo.enemies);

        camera.update(player, WORLD.width, WORLD.height);
    });
}

loadLevelNumber(1).catch(error => {
    console.error('Não foi possível carregar a fase 1:', error);
});

//RESTART - recarrega a fase e clareia a tela
function restartGame(levelIndex = LevelManager.currentLevelIndex) {
    player.respawn();
    isDreamWorld = false;
    SoundManager.swapDimensionMusic(false);
    particles.length = 0;
    deathTimer = 0;
    blinkTimer = -1;
    loadLevelNumber(levelIndex);

    gameState = GAME_STATE.FADING;
    fadeTimer = FADE_TIME; //pula a parte do menu, só clareia
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //MUNDO --------------------
    ctx.save();
    //SCREEN SHAKE
    let shakeX = 0;
    let shakeY = 0;
    if (camera.shakeTimer > 0) {
        shakeX = (Math.random() * 2 - 1) * camera.shakeStrength;
        shakeY = (Math.random() * 2 - 1) * camera.shakeStrength;
    }
    //segura o shake dentro do mapa, senao aparece borda branca
    const viewPosition = camera.getViewPosition(WORLD.width, WORLD.height, shakeX, shakeY);
    ctx.translate(-viewPosition.x, -viewPosition.y);

    //matriz de blocos da dimensão ativa
    LevelManager.drawMap(ctx, isDreamWorld);

    player.draw(ctx);

    enemies.forEach(enemy => enemy.draw(ctx, isDreamWorld));

    drawParticles(ctx);
    
    ctx.restore();
    //FIM DO MUNDO (CAMERA VOLTA)

    if (blinkTimer >= 0) {
        UI.drawBlink(ctx, canvas.width, canvas.height, Math.floor(blinkTimer / BLINK_FRAME_TIME));
    }

    //menu continua aparecendo na 1a metade do fade
    const menuOnScreen = gameState === GAME_STATE.MENU ||
        (gameState === GAME_STATE.FADING && fadeTimer < FADE_TIME);

    //OVERLAY DE PAUSE
    if (menuOnScreen) {
        //sem hover durante o fade
        const menuMouse = gameState === GAME_STATE.MENU
            ? { x: mouse.screenX, y: mouse.screenY }
            : { x: -1, y: -1 };
        activeButtons = UI.drawMenu(ctx, canvas.width, canvas.height, configInput, menuMouse);
    } else if (gameState === GAME_STATE.PAUSED) {
        ctx.fillStyle = '#4c2ae3bf';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!menuOnScreen) {
        UI.drawHealth(ctx, player);
        UI.drawCrystalCounter(ctx, player.crystalCount, canvas.width);
    }

    //DICAS DE INTERAÇÃO
    if (gameState === GAME_STATE.PLAYING && !player.isDead) {
        const playerBounds = player.getBoundingBox(player.x, player.y);
        //dica do portão abrir qnd ta perto
        const gateHint = LevelManager.getNearbyGateHint(playerBounds, isDreamWorld);
        if (gateHint) {
            UI.drawProximityMessage(
                ctx,
                gateHint[0],
                gateHint[1],
                player.x - camera.x + player.size / 2,
                player.y - camera.y - 14
            );
        //tecla E qnd ta perto de algo interativo
        } else if (LevelManager.checkManualInteraction(playerBounds, isDreamWorld, true)) {
            UI.drawInteractHint(ctx, player.x - camera.x + player.size / 2, player.y - camera.y - 14);
        }
    }

    ctx.fillStyle = '#0f102f';
    ctx.textBaseline = 'middle';

    if (gameState === GAME_STATE.PAUSED) {
        ctx.textAlign = 'center';
        ctx.font = '32px sans-serif';
        ctx.fillText('PAUSADO', canvas.width / 2, canvas.height / 2);
        ctx.font = '16px sans-serif';
        ctx.fillText('Pressione P para continuar', canvas.width / 2, canvas.height / 2 + 40);
    } 

    //FADE: tela preta aparece e depois some
    if (gameState === GAME_STATE.FADING) {
        let alpha;
        if (fadeTimer < FADE_TIME) {
            alpha = fadeTimer / FADE_TIME;                   //escurece
        } else {
            alpha = 1 - (fadeTimer - FADE_TIME) / FADE_TIME; //clareia
        }
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    //TELA DE RESTART
    if (gameState === GAME_STATE.DEAD) {
        UI.drawDeathScreen(ctx, canvas.width, canvas.height, Math.min(1, fadeTimer / FADE_TIME));
    }
    if (gameState === GAME_STATE.VICTORY) {
        UI.drawVictoryScreen(ctx, canvas.width, canvas.height);
    }
} //End de draw

function gameLoop(timestamp) {
    const deltaTime = lastFrameTime === null
        ? 0
        : Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;

    if (gameState === GAME_STATE.PLAYING) {
        if (!player.isDead) {
            player.update(deltaTime, keys, WORLD.width, WORLD.height, isDreamWorld, ctx);
        }

        enemies.forEach(enemy => enemy.update(deltaTime, player, isDreamWorld));

        const pressurePlateBounds = [];
        if (!player.isDead) {
            pressurePlateBounds.push(player.getBoundingBox(player.x, player.y));
        }

        const currentDimension = isDreamWorld ? 'blue' : 'yellow';
        for (const enemy of enemies) {
            if (!enemy.isAlive ||
                (enemy.dimension !== 'both' && enemy.dimension !== currentDimension)) {
                continue;
            }

            pressurePlateBounds.push({
                x: enemy.x,
                y: enemy.y,
                width: enemy.size,
                height: enemy.size
            });
        }
        //liberar a placa, e release_time
        LevelManager.updatePressurePlateTargets(pressurePlateBounds, isDreamWorld, deltaTime);

        updateParticles(deltaTime);

        camera.update(player, WORLD.width, WORLD.height);

        if (camera.shakeTimer > 0) {
            camera.shakeTimer -= deltaTime;
        }

        if (blinkTimer >= 0) {
            blinkTimer += deltaTime;
            if (blinkTimer >= BLINK_FRAME_TIME * BLINK_FRAME_COUNT) blinkTimer = -1;
        }

        //mira e ataque da espada
        if (mouse.screenX >= 0) {
            player.aimAt(mouse.screenX + camera.x, mouse.screenY + camera.y);
        }
        if (mouse.clicked && !player.isDead) {
            player.attack(enemies, isDreamWorld);
        }

        //player morreu, espera as particulas e escurece
        if (player.isDead) {
            deathTimer += deltaTime;
            if (deathTimer >= DEATH_DELAY) {
                gameState = GAME_STATE.DEAD;
                fadeTimer = 0;
            }
        }
    }

    if (gameState === GAME_STATE.DEAD) {
        fadeTimer += deltaTime;
    }

    //acabou o fade, começa o jogo
    if (gameState === GAME_STATE.FADING) {
        fadeTimer += deltaTime;
        if (fadeTimer >= FADE_TIME * 2) {
            gameState = GAME_STATE.PLAYING;
        }
    }

    draw();
    mouse.clicked = false;
    requestAnimationFrame(gameLoop);
}//End de gameLoop

//Controle de Pause
function togglePause() {
    if (gameState === GAME_STATE.PLAYING) {
        gameState = GAME_STATE.PAUSED;
    } else {
        gameState = GAME_STATE.PLAYING;
    }
}

//Trocar de dimensão por input
function triggerDimensionSwitch() {
    if (gameState === GAME_STATE.PLAYING && !player.isDead && player.trySwitchDimension()) {
        isDreamWorld = !isDreamWorld;
        SoundManager.sfx('blink');
        blinkTimer = 0;
        SoundManager.swapDimensionMusic(isDreamWorld);
    }
}

//TECLADO ------------------
//Pause
window.addEventListener('keydown', (event) => {
    keys[event.code] = true;

    if (event.code === 'Space') {
        event.preventDefault(); //impede de rolar a pagina

        if (!event.repeat && gameState === GAME_STATE.PLAYING &&
            !player.isDead && player.trySwitchDimension()) {

                triggerDimensionSwitch();
            /*
            isDreamWorld = !isDreamWorld;
            blinkTimer = 0;
            SoundManager.sfx('blink');

            SoundManager.swapDimensionMusic(isDreamWorld);*/
        }
    }

    //INTERAGIR COM OBJETO
    if (event.code === 'KeyE' && !event.repeat && gameState === GAME_STATE.PLAYING && !player.isDead){
        const playerBounds = player.getBoundingBox(player.x, player.y);
        LevelManager.checkManualInteraction(playerBounds, isDreamWorld);
    }

    //Pause e impede repetir enqt pressiona
    if (event.code === 'KeyP' && !event.repeat &&
        gameState !== GAME_STATE.DEAD && gameState !== GAME_STATE.VICTORY) {
        togglePause();
    }

    //Na tela de morte o R reinicia dps do fade escurecer
    if (event.code === 'KeyR' && gameState === GAME_STATE.DEAD && fadeTimer >= FADE_TIME) {
        restartGame();
    }
    if (event.code === 'KeyR' && !event.repeat && gameState === GAME_STATE.VICTORY) {
        restartGame(1);
    }
});

window.addEventListener('keyup', (event) => {
    delete keys[event.code];
});

//perder foco da janela e limpa teclado
window.addEventListener('blur', () => {
    for (const key of Object.keys(keys)) {
        delete keys[key];
    }
});

//recebe posição do mouse
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const screenX = (event.clientX - rect.left) * canvas.width / rect.width;
    const screenY = (event.clientY - rect.top) * canvas.height / rect.height;

    // Posição na tela (usada pelo hover dos botões do menu)
    mouse.screenX = screenX;
    mouse.screenY = screenY;
});

//mouse saiu do canvas: tira o hover dos botões
canvas.addEventListener('mouseleave', () => {
    mouse.screenX = -1;
    mouse.screenY = -1;
});
//recebe posição do click
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const screenX = (event.clientX - rect.left) * canvas.width / rect.width;
    const screenY = (event.clientY - rect.top) * canvas.height / rect.height;

    //clique tambem reinicia
    if (gameState === GAME_STATE.DEAD) {
        if (fadeTimer >= FADE_TIME) {
            restartGame();
        }
        return;
    }
    if (gameState === GAME_STATE.VICTORY) {
        restartGame(1);
        return;
    }

    if (gameState === GAME_STATE.MENU) {
        UI.handleMenuClick(
            { x: screenX, y: screenY },
            activeButtons,
            {
                onStart: () => {
                    gameState = GAME_STATE.FADING; //começa o fade
                    fadeTimer = 0;
                    canvas.style.cursor = 'default';
                    SoundManager.startBGM();

                    //Se escolheu PISCAR então abre a câmera e inicia a detecção de piscada
                    if (configInput === 'blink' && window.WebcamBlink) {
                        window.WebcamBlink.start();
                    }
                },
                onToggleInput: () => {
                    configInput = configInput === 'space' ? 'blink' : 'space';
                    if (window.WebcamBlink) {
                        if (configInput === 'blink') {
                            //Inicializa e liga a câmera já no menu para não ter atraso qnd dar Play
                            window.WebcamBlink.init(triggerDimensionSwitch).then(() => {
                                window.WebcamBlink.start();
                            });
                        } else {
                            window.WebcamBlink.stop();
                        }
                    }
                }
            }
        );
        return;
    }

    mouse.clicked = true;
});

requestAnimationFrame(gameLoop); //inicia loop