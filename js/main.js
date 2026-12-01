//inicialização da tela
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const GAME_STATE = Object.freeze({
    MENU: 'menu',
    CUTSCENE: 'cutscene',
    FADING: 'transicao',
    PLAYING: 'jogando',
    PAUSED: 'pausado'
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

//TRANSIÇÃO DO MENU PRO JOGO (fade out do menu + fade in do jogo)
const FADE_TIME = 0.5; //segundos de cada metade
let fadeTimer = 0;

//Configuraçao do MUNDO do jogo (TAMANHO DO MAPA)
const WORLD = {
    width: 2000,
    height: 1500
}

function setWorldSize(newWidth, newHeight) {
    WORLD.width = newWidth;
    WORLD.height = newHeight;
}

//-------- CAMERA --------------
const camera = {
    x: 0,
    y: 0,
    width: canvas.width,
    height: canvas.height,
    update(player) {
        //centraliza a camera no player
        const playerCentroX = player.x + player.size / 2;
        const playerCentroY = player.y + player.size / 2;
        //seguir HORIZONTALMENTE
        this.x = playerCentroX - this.width / 2;
        //seguir VERTICALMENTE
        const targetY = playerCentroY - this.height / 2;
        const maxY = WORLD.height - this.height;

        this.y = Math.min(Math.max(0, targetY), maxY);

        //clamping geral pra camera não mostrar fora do mapa
        this.x = Math.min(Math.max(0, this.x), WORLD.width - this.width);
        this.y = Math.min(Math.max(0, this.y), WORLD.height - this.height);
    }
};

//Carregamento do Spritesheet do Player
const playerImage = new Image();
playerImage.src = 'assets/player-sheet.png';

//inicializa player no meio e embaixo do mundo
const player = new Player(0, 0);
player.image = playerImage;

//Sprite da espada (aparece quando o player pega a espada)
const swordImage = new Image();
swordImage.src = 'assets/sword.png';
player.swordImage = swordImage;

const slashImage = new Image();
slashImage.src = 'assets/slash.png';
player.slashImage = slashImage;
player.x = (WORLD.width - player.size) / 2;
player.y = WORLD.height - player.size;
camera.update(player);

//INSTANCIAR INIMIGO
const enemies = [
    // MonoDim Yellow
    new Enemy({ x: 600, y: 1200 }, { x: 900, y: 1200 }, 'yellow'),

    // MonoDim Blue
    new Enemy({ x: 1400, y: 1200 }, { x: 1400, y: 1450 }, 'blue'),

    // Duodimension
    new Enemy({ x: 1000, y: 1400 }, { x: 1200, y: 1400 }, 'both', { speed: 140, detectionRadius: 220 })
];

//------------CARREGAR FASE (JSON) ---------------
function loadLevelNumber(levelNum) {
    return LevelManager.loadLevelByIndex(levelNum, () => {
        console.log(`Fase ${levelNum} carregada`);
    }).then(levelInfo => {
        //ajusta mundo baseado na fase
        setWorldSize(levelInfo.width, levelInfo.height);

        player.x = levelInfo.spawnX;
        player.y = levelInfo.spawnY;

        camera.update(player);
    });
}

loadLevelNumber(1).catch(error => {
    console.error('Não foi possível carregar a fase 1:', error);
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //MUNDO --------------------
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    //matriz de blocos da dimensão ativa
    LevelManager.drawMap(ctx, isDreamWorld);

    player.draw(ctx);

    enemies.forEach(enemy => enemy.draw(ctx, isDreamWorld));
    
    ctx.restore();
    //FIM DO MUNDO (CAMERA VOLTA)

    //na primeira metade da transição o menu continua na tela (escurecendo)
    const menuOnScreen = gameState === GAME_STATE.MENU ||
        (gameState === GAME_STATE.FADING && fadeTimer < FADE_TIME);

    //OVERLAY DE PAUSE
    if (menuOnScreen) {
        //durante a transição o mouse não faz hover nos botões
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
    }

    //"Press E" quando o player está perto de algo interativo
    if (gameState === GAME_STATE.PLAYING) {
        const playerBounds = player.getBoundingBox(player.x, player.y);
        if (LevelManager.checkManualInteraction(playerBounds, isDreamWorld, true)) {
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
    } else if (gameState === GAME_STATE.PLAYING) {
        ctx.textAlign = 'left';
        ctx.font = '16px sans-serif';
        ctx.fillText('JOGANDO', 16, 24);
        ctx.fillText('WASD para mover - P para pausar', 16, 48);
    }

    //TRANSIÇÃO: tela preta que aparece (fade out) e depois some (fade in)
    if (gameState === GAME_STATE.FADING) {
        let alpha;
        if (fadeTimer < FADE_TIME) {
            alpha = fadeTimer / FADE_TIME;                   //menu escurecendo: 0 -> 1
        } else {
            alpha = 1 - (fadeTimer - FADE_TIME) / FADE_TIME; //jogo clareando: 1 -> 0
        }
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
} //End de draw

function gameLoop(timestamp) {
    const deltaTime = lastFrameTime === null
        ? 0
        : Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;

    if (gameState === GAME_STATE.PLAYING) {
        player.update(deltaTime, keys, WORLD.width, WORLD.height, isDreamWorld, ctx);

        enemies.forEach(enemy => enemy.update(deltaTime, player, isDreamWorld));

        camera.update(player);

        //espada mira no mouse e ataca no clique
        if (mouse.screenX >= 0) {
            player.aimAt(mouse.screenX + camera.x, mouse.screenY + camera.y);
        }
        if (mouse.clicked) {
            player.attack();
        }
    }

    //TRANSIÇÃO: quando acaba o fade, começa o jogo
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

//TECLADO ------------------
//Pause
window.addEventListener('keydown', (event) => {
    keys[event.code] = true;

    if (event.code === 'Space') {
        event.preventDefault(); //impede de rolar a pagina

        if(!event.repeat && gameState === GAME_STATE.PLAYING) {
            isDreamWorld = !isDreamWorld;
            SoundManager.sfx('blink');

            SoundManager.swapDimensionMusic(isDreamWorld);
        }
    }

    //INTERAGIR COM OBJETO
    if (event.code === 'KeyE' && !event.repeat && gameState === GAME_STATE.PLAYING){
        const playerBounds = player.getBoundingBox(player.x, player.y);
        LevelManager.checkManualInteraction(playerBounds, isDreamWorld);
    }

    //Pause e impede repetir enqt pressiona
    if (event.code === 'KeyP' && !event.repeat) {
        togglePause();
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

    // Converte a posição do cursor na tela pra posição real no mundo do jogo
    mouse.x = screenX + camera.x;
    mouse.y = screenY + camera.y;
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

    if (gameState === GAME_STATE.MENU) {
        UI.handleMenuClick(
            { x: screenX, y: screenY },
            activeButtons,
            {
                onStart: () => {
                    gameState = GAME_STATE.FADING; //começa a transição (vira PLAYING no fim)
                    fadeTimer = 0;
                    canvas.style.cursor = 'default';
                    SoundManager.startBGM();
                },
                onToggleInput: () => {
                    configInput = configInput === 'space' ? 'blink' : 'space';
                }
            }
        );
        return;
    }

    mouse.x = screenX + camera.x;
    mouse.y = screenY + camera.y;
    mouse.clicked = true;
});

requestAnimationFrame(gameLoop); //inicia loop