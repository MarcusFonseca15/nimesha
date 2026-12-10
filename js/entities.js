const PLAYER_FRAME_SIZE = 16;
const PLAYER_FRAME_COUNT = 3;
const PLAYER_FRAME_DURATION = 0.12;

const SWORD_ATTACK_TIME = 0.2; //tempo do golpe em seg
const SWORD_SWING = 1.2;       //o quanto a espada gira no golpe (radiano)
const DIMENSION_SWITCH_COOLDOWN = 0.5;

//slash.png tem 4 frames de 32x16 empilhados
const SLASH_FRAME_WIDTH = 32;
const SLASH_FRAME_HEIGHT = 16;
const SLASH_FRAME_COUNT = 4;

const chargerWarningImage = new Image();
chargerWarningImage.src = 'assets/ui/warning.png';

//SPRITES DOS INIMIGOS ----------------
//a 1ª linha da sheet é o titulo, depois vem uma linha por direção (baixo, direita, cima, esquerda)
//cada animação ocupa 4 frames de 16x16
function loadEnemySheet(src) {
    const img = new Image();
    img.src = src;
    return img;
}

//anims = em qual bloco de 4 frames ta cada animação
const ENEMY_SPRITES = {
    charger: {
        image: loadEnemySheet('assets/charger-sheet.png'),
        anims: { idle: 0, walk: 1, atk: 2, hit: 3, death: 4 }
    },
    //no stalker o hit é o 1º frame da morte
    stalker: {
        image: loadEnemySheet('assets/stalker-sheet.png'),
        anims: { idle: 0, walk: 1, atk: 2, hit: 3, death: 3 }
    }
};

const ENEMY_FRAME_SIZE = 16;
const ENEMY_FRAME_COUNT = 4;
const ENEMY_DRAW_SIZE = 48;      //16px x3, igual os tiles
const ENEMY_DEATH_TIME = 0.48;   //duração da animação de morte
const STALKER_ATTACK_TIME = 0.4; //duração da mordida

//PARTICULAS ----------------
//particle.png é uma bolinha branca de 8px no meio de um sprite 32x32
const particleImage = new Image();
particleImage.src = 'assets/particle.png';
const particles = [];
//1 pixel da particula = 3px na tela, igual nos tiles
const PARTICLE_PIXEL = 3;

//gera a bolinha em varios tamanhos (1 a 16px) quando o sprite carrega
const particleSprites = [];
particleImage.onload = () => {
    for (let n = 1; n <= 16; n++) {
        const c = document.createElement('canvas');
        c.width = n;
        c.height = n;
        const cctx = c.getContext('2d');
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(particleImage, 12, 12, 8, 8, 0, 0, n, n); //recorta só a bolinha do sprite
        particleSprites[n] = c;
    }
};

function spawnExplosion(x, y) {
    //pixels = largura da bolinha
    particles.push({ x, y, vx: 0, vy: 0, pixels: 16, life: 0.1, maxLife: 0.1 });

    for (let i = 0; i < 10; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 100 + Math.random() * 200;
        const life = 0.3 + Math.random() * 0.3;
        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            pixels: 2 + Math.floor(Math.random() * 7), //de 2 a 8 pixels
            life, maxLife: life
        });
    }
}

function updateParticles(deltaTime) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= deltaTime;
        if (p.life <= 0) {
            particles.splice(i, 1); //acabou, tira da lista
            continue;
        }
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        //vai freando
        p.vx -= p.vx * Math.min(1, deltaTime * 5);
        p.vy -= p.vy * Math.min(1, deltaTime * 5);
    }
}

function drawParticles(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    particles.forEach(p => {
        //vai encolhendo 1 pixel por vez até sumir
        const pixels = Math.ceil(p.pixels * (p.life / p.maxLife));
        const sprite = particleSprites[pixels];
        if (!sprite) return; //sprite ainda não carregou

        const size = pixels * PARTICLE_PIXEL;
        //arredonda pra multiplo de 3 pra alinhar com os pixels dos tiles
        const drawX = Math.round((p.x - size / 2) / PARTICLE_PIXEL) * PARTICLE_PIXEL;
        const drawY = Math.round((p.y - size / 2) / PARTICLE_PIXEL) * PARTICLE_PIXEL;
        ctx.drawImage(sprite, drawX, drawY, size, size);
    });
    ctx.restore();
}

class Entity {
    constructor(x, y, size, maxHp) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.hp = maxHp;
        this.maxHp = maxHp;
        this.flashTimer = 0;
    }

    getBoundingBox(targetX = this.x, targetY = this.y) {
        const width = this.size * 0.6;
        const height = this.size * 0.3;

        return {
            x: targetX + (this.size - width) / 2,
            y: targetY + this.size - height,
            width,
            height
        };
    }

    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
    }

    updateFlashTimer(deltaTime) {
        this.flashTimer = Math.max(0, this.flashTimer - deltaTime);
    }
}

class Player extends Entity {
    constructor(x, y, size = 45, speed = 230) {
        super(x, y, size, 5);
        this.speed = speed;
        this.image = null;
        this.direction = { x: 1, y: 0 }; //facing
        this.isMoving = false;
        this.animationFrame = 0;
        this.animationTimer = 0;

        this.crystalCount = 0;
        this.hitCooldownTimer = 0; //tempo restante do cooldown de dano (1seg)
        this.regeneraTimer = 0; //tempo acumulado para regeneração (20seg)
        this.isDead = false;
        this.dimensionSwitchCooldownTimer = 0;

        //ESPADA
        this.hasSword = false;
        this.swordImage = null;
        this.slashImage = null;
        this.aimAngle = 0;    //angulo pro mouse
        this.swordOffset = 0; //giro extra da espada no golpe (0 = reta pro mouse)
        this.swordSide = 1;   //lado do golpe, 1 ou -1, troca a cada ataque
        this.attackTimer = 0; //timer do ataque
        this.slashAngle = 0;  //angulo do ultimo golpe (pro slash)
    }

    //mira a espada no mouse
    aimAt(targetX, targetY) {
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        this.aimAngle = Math.atan2(targetY - centerY, targetX - centerX);
    }

    trySwitchDimension() {
        if (this.dimensionSwitchCooldownTimer > 0) return false;
        this.dimensionSwitchCooldownTimer = DIMENSION_SWITCH_COOLDOWN;
        return true;
    }

    attack(enemies, isDreamWorld) {
        if (!this.hasSword || this.attackTimer > 0) return false;
        this.swordSide = -this.swordSide; //troca o lado
        this.attackTimer = SWORD_ATTACK_TIME;
        this.slashAngle = this.aimAngle;

        const hitEnemies = enemies.filter(enemy =>
            this.isEnemyInSwordArc(enemy, isDreamWorld)
        );

        if (hitEnemies.length > 0) {
            //knockback na direção do golpe
            const dirX = Math.cos(this.slashAngle);
            const dirY = Math.sin(this.slashAngle);
            hitEnemies.forEach(enemy => enemy.takeDamage(1, dirX, dirY));
            SoundManager.sfx('sword_hit');
        } else {
            SoundManager.sfx('sword_miss');
        }

        return true;
    }

    isEnemyInSwordArc(enemy, isDreamWorld) {
        if (!enemy.isAlive || enemy.isDying) return false; //morrendo nao leva hit de novo

        const currentDimension = isDreamWorld ? 'blue' : 'yellow';
        if (enemy.dimension !== 'both' && enemy.dimension !== currentDimension) return false;

        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        const enemyCenterX = enemy.x + enemy.size / 2;
        const enemyCenterY = enemy.y + enemy.size / 2;
        const deltaX = enemyCenterX - centerX;
        const deltaY = enemyCenterY - centerY;
        const distance = Math.hypot(deltaX, deltaY);
        const angle = Math.atan2(deltaY, deltaX);
        const angleDifference = Math.atan2(
            Math.sin(angle - this.aimAngle),
            Math.cos(angle - this.aimAngle)
        );

        return distance >= this.size * 0.2 &&
            distance <= this.size * 1.5 + enemy.size / 2 &&
            Math.abs(angleDifference) <= SWORD_SWING;
    }

    takeDamage(amount){
        if (this.isDead) return;
        if (this.hitCooldownTimer <=0){
            super.takeDamage(amount);
            //acabou a vida
            if (this.hp <= 0) {
                this.die();
                return;
            }
            this.hitCooldownTimer = 1.0; //bloqueia por 1seg
            this.flashTimer = 0.15; //pisca branco
            camera.shakeTimer = 0.2; //shake na tela
            SoundManager.sfx('damage');
        }
    }

    //player morre e explode em particulas
    die() {
        if (this.isDead) return;
        this.hp = 0;
        this.isDead = true;
        spawnExplosion(this.x + this.size / 2, this.y + this.size / 2);
        camera.shakeTimer = 0.3;
        SoundManager.sfx('death');
    }

    //reseta o player pro restart
    respawn() {
        this.hp = this.maxHp;
        this.crystalCount = 0;
        this.isDead = false;
        this.hasSword = false; //a espada volta pro mapa quando a fase recarrega
        this.hitCooldownTimer = 0;
        this.dimensionSwitchCooldownTimer = 0;
        this.flashTimer = 0;
        this.regeneraTimer = 0;
        this.attackTimer = 0;
        this.swordOffset = 0;
    }


    update(deltaTime, keys, worldWidth, worldHeight, isDreamWorld) {
        //direção (anula direçao oposta ao msm tempo com Boolean)
        let moveX = Number(Boolean(keys.KeyD)) - Number(Boolean(keys.KeyA));
        let moveY = Number(Boolean(keys.KeyS)) - Number(Boolean(keys.KeyW));

        //normaliza a direção pra vel. ser constante
        const magnitude = Math.hypot(moveX, moveY);
        if (magnitude > 0) {
            moveX /= magnitude;
            moveY /= magnitude;
            this.direction.x = moveX;
            this.direction.y = moveY;
        }

        const stepX = moveX * this.speed * deltaTime;
        const stepY = moveY * this.speed * deltaTime;

        let nextX = this.x + stepX;
        let nextY = this.y + stepY;

        //Limite da borda do mundo
        nextX = Math.max(0, Math.min(worldWidth - this.size, nextX));
        nextY = Math.max(0, Math.min(worldHeight - this.size, nextY));

        //COLISÃO EM X
        const boundsX = this.getBoundingBox(nextX, this.y);
        if (!LevelManager.checkMapCollision(boundsX, isDreamWorld)){
            this.x = nextX;
        }

        //COLISÃO EM Y
        const boundsY = this.getBoundingBox(this.x, nextY);
        if (!LevelManager.checkMapCollision(boundsY, isDreamWorld)){
            this.y = nextY;
        }

        const bounds = this.getBoundingBox(this.x, this.y);
        LevelManager.checkAutoTriggers(bounds, isDreamWorld);

        this.isMoving = (moveX !== 0 || moveY !== 0);

        //TIMERS DE VIDA --------------
        if(this.hitCooldownTimer > 0){
            this.hitCooldownTimer -= deltaTime;
        }

        if (this.dimensionSwitchCooldownTimer > 0) {
            this.dimensionSwitchCooldownTimer -= deltaTime;
        }

        this.updateFlashTimer(deltaTime);

        //ESPADA: gira no golpe e depois volta devagar pro mouse
        if (this.attackTimer > 0) {
            this.attackTimer -= deltaTime;
            const progress = 1 - Math.max(0, this.attackTimer) / SWORD_ATTACK_TIME; //vai de 0 a 1
            this.swordOffset = this.swordSide * SWORD_SWING * (2 * progress - 1);
        } else {
            this.swordOffset -= this.swordOffset * Math.min(1, deltaTime * 15);
        }

        //Regenera 1 HP a cada 20 segundos
        if(this.hp < this.maxHp){
            this.regeneraTimer += deltaTime;
            if(this.regeneraTimer>=20.0){
                this.hp = Math.min(this.maxHp, this.hp + 1);
                this.regeneraTimer=0;
            }
        }

        LevelManager.suffocation(this, isDreamWorld, deltaTime);
        // ATUALIZAÇÃO DA ANIMAÇÃO DO PLAYER ------------
        if (this.isMoving) {
            this.animationTimer += deltaTime;
            while (this.animationTimer >= PLAYER_FRAME_DURATION) {
                this.animationTimer -= PLAYER_FRAME_DURATION;
                this.animationFrame = (this.animationFrame + 1) % PLAYER_FRAME_COUNT;
            }
        } else {
            this.animationFrame = 0;
            this.animationTimer = 0;
        }
    } //End de update

    draw(ctx) {
        if (this.isDead) return; //morto nao desenha, so sobra as particulas

        //mirando pra cima a espada fica atras do player
        const swordBehind = Math.sin(this.aimAngle) < 0;
        if (swordBehind) {
            this.drawSword(ctx);
        }

        if (this.image && this.image.complete && this.image.naturalWidth > 0) {
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            const sourceX = this.animationFrame * PLAYER_FRAME_SIZE;

            //deixa o sprite branco qnd toma dano
            if (this.flashTimer > 0) {
                ctx.filter = 'brightness(0) invert(1)';
            }

            if (this.direction.x < 0) {
                // Inverte o contexto no eixo X e centraliza no frame do player
                ctx.translate(this.x + this.size, this.y);
                ctx.scale(-1, 1);
                ctx.drawImage(
                    this.image,
                    sourceX, 0, PLAYER_FRAME_SIZE, PLAYER_FRAME_SIZE,
                    0, 0, this.size, this.size
                );
            } else {
                ctx.drawImage(
                    this.image,
                    sourceX, 0, PLAYER_FRAME_SIZE, PLAYER_FRAME_SIZE,
                    this.x, this.y, this.size, this.size
                );
            }
            ctx.restore();
        } else {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(this.x, this.y, this.size, this.size);
        }

        if (!swordBehind) {
            this.drawSword(ctx);
        }
        this.drawSlash(ctx);
    } // End de draw

    //ESPADA ORBITANDO O PLAYER
    drawSword(ctx) {
        if (!this.hasSword || !this.swordImage || !this.swordImage.complete) return;

        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(centerX, centerY);
        ctx.rotate(this.aimAngle + this.swordOffset + Math.PI / 2); //+90 pq o sprite ta virado pra cima
        ctx.drawImage(this.swordImage, -this.size / 2, -this.size - 4, this.size, this.size);
        ctx.restore();
    }

    //SLASH
    drawSlash(ctx) {
        if (this.attackTimer <= 0 || !this.slashImage || !this.slashImage.complete) return;

        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;

        //frame atual do slash
        const progress = 1 - this.attackTimer / SWORD_ATTACK_TIME; //vai de 0 a 1
        const frame = Math.min(SLASH_FRAME_COUNT - 1, Math.floor(progress * SLASH_FRAME_COUNT));

        //escala igual a do player
        const scale = this.size / 16;
        const width = SLASH_FRAME_WIDTH * scale;
        const height = SLASH_FRAME_HEIGHT * scale;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(centerX, centerY);
        ctx.rotate(this.slashAngle + Math.PI / 2); //sprite virado pra cima
        ctx.scale(this.swordSide, 1);              //espelha pro outro lado
        ctx.drawImage(
            this.slashImage,
            0, frame * SLASH_FRAME_HEIGHT, SLASH_FRAME_WIDTH, SLASH_FRAME_HEIGHT,
            -width / 2, -height - 12, width, height
        );
        ctx.restore();
    }

} //End de Player ----------------


class Enemy extends Entity {
    constructor(patrolStart, patrolEnd, dimension = 'yellow', type='stalker', options = {}) {
        const statsByType = {
            stalker: {
                hp: 3,
                atk: 1,
                speed: 150,
                patrolSpeedMultiplier: 0.6,
                rushSpeedMultiplier: 1
            },
            charger: {
                hp: 8,
                atk: 2,
                speed: 150,
                patrolSpeedMultiplier: 1,
                rushSpeedMultiplier: 4
            }
        };
        const stats = statsByType[type] || statsByType.stalker;
        super(patrolStart.x, patrolStart.y, options.size || 35, stats.hp);

        this.patrolStart = { x: patrolStart.x, y: patrolStart.y };
        this.patrolEnd = { x: patrolEnd.x, y: patrolEnd.y };
        this.patrolTarget = this.patrolEnd; //alterna entre start e end

        //define se ele é monoDim.(amarelo/azul) ou duoDim.
        this.dimension = dimension;
        this.type = type; //stalker ou charger

        this.atk = stats.atk;
        this.speed = stats.speed;
        this.patrolSpeedMultiplier = stats.patrolSpeedMultiplier;
        this.rushSpeedMultiplier = stats.rushSpeedMultiplier;

        //Estados do stalker: patrolling, chasing, returning; charger: patrolling, lock, rush, stunned
        this.state = 'patrolling';
        this.detectionRadius = options.detectionRadius || 200;

        //MOVIMENTO CHARGER
        //orientação do charger, se rota JSON Y variar, é vertical
        const isVertical = Math.abs(this.patrolEnd.y - this.patrolStart.y) > Math.abs(this.patrolEnd.x - this.patrolStart.x);
        this.moveDir = isVertical ? { x: 0, y: 1 } : { x: 1, y: 0 };
        this.rushDir = { x: 0, y: 0 };

        this.lockTimer = 0;
        this.stunnedTimer = 0;

        this.isAlive = true;
        this.playerContactTimer = 0;
        this.isTouchingPlayer = false;
        this.spikeDamageTimer = 0;

        this.knockbackX = 0;
        this.knockbackY = 0;

        //vida zerou: fica branco durante o knockback e depois explode
        this.isDying = false;

        //animação
        this.animTimer = 0;
        this.deathTimer = 0;
        this.attackAnimTimer = 0;
        this.isMoving = false;
        this.facingRow = 0; //linha da sheet: 0 baixo, 1 direita, 2 cima, 3 esquerda
    }

    //vira o sprite pro lado em que ele ta indo
    setFacing(dirX, dirY) {
        if (dirX === 0 && dirY === 0) return;
        if (Math.abs(dirX) > Math.abs(dirY)) {
            this.facingRow = dirX > 0 ? 1 : 3;
        } else {
            this.facingRow = dirY > 0 ? 0 : 2;
        }
    }

    //dirX/dirY = pra onde ele é empurrado
    takeDamage(amount, dirX = 0, dirY = 0){
        if (!this.isAlive || this.isDying) return;

        super.takeDamage(amount);
        this.flashTimer = 0.15;
        camera.shakeTimer = 0.1; //shake mais curto que o do player

        //empurrão, o update vai freando
        const knockbackSpeed = 900;
        this.knockbackX = dirX * knockbackSpeed;
        this.knockbackY = dirY * knockbackSpeed;

        if (this.hp <= 0) {
            this.hp = 0;
            this.isDying = true; //so explode quando o knockback acabar
            SoundManager.sfx('enemy_death');
        }
    }

    checkPlayerCollision(player, deltaTime) {
        if (!this.isAlive) return;

        const enemyBounds = this.getBoundingBox();
        const playerBounds = player.getBoundingBox(player.x, player.y);

        if (!LevelManager.isAABBCollision(enemyBounds, playerBounds)) {
            this.isTouchingPlayer = false;
            this.playerContactTimer = 0;
            return;
        }

        if (!this.isTouchingPlayer) {
            this.isTouchingPlayer = true;
            this.playerContactTimer = 0;
            player.takeDamage(this.atk);
            this.attackAnimTimer = STALKER_ATTACK_TIME;
            return;
        }

        this.playerContactTimer += deltaTime;
        if (this.playerContactTimer >= 1) {
            this.playerContactTimer %= 1;
            player.takeDamage(this.atk);
            this.attackAnimTimer = STALKER_ATTACK_TIME;
        }

    }

    updateSpikeDamage(deltaTime, isDreamWorld) {
        if (this.isDying) return;

        const enemyBounds = this.getBoundingBox();
        if (!LevelManager.checkAutoTriggers(enemyBounds, isDreamWorld, this)) {
            this.spikeDamageTimer = 0;
            return;
        }

        this.spikeDamageTimer -= deltaTime;
        if (this.spikeDamageTimer <= 0) {
            this.takeDamage(1);
            this.spikeDamageTimer = 1;
        }
    }

    moveWithCollision(deltaX, deltaY, isDreamWorld, onCollision) {
        const boundsX = this.getBoundingBox(this.x + deltaX, this.y);
        const canMoveX = !LevelManager.checkMapCollision(boundsX, isDreamWorld);
        if (canMoveX) {
            this.x += deltaX;
        } else if (onCollision) {
            onCollision(boundsX);
        }

        const boundsY = this.getBoundingBox(this.x, this.y + deltaY);
        const canMoveY = !LevelManager.checkMapCollision(boundsY, isDreamWorld);
        if (canMoveY) {
            this.y += deltaY;
        } else if (onCollision) {
            onCollision(boundsY);
        }

        return canMoveX && canMoveY;
    }

    breakCrackAtCollision(bounds, isDreamWorld) {
        const levelData = LevelManager.currentLevelData;
        const mapGrid = isDreamWorld ? levelData.dimensaoB : levelData.dimensaoA;
        const floorInfo = levelData.blocos.find(block => block.categoria === 'floor');

        LevelManager.forEachTileInBounds(bounds, (tileX, tileY) => {
            if (tileX < 0 || tileX >= levelData.largura ||
                tileY < 0 || tileY >= levelData.altura) {
                return;
            }

            const block = levelData.blocos.find(item => item.char === mapGrid[tileY][tileX]);
            if (!block || block.glifo !== 'crack') return;

            const tileBounds = LevelManager.getTileBounds(tileX, tileY);

            if (LevelManager.isAABBCollision(bounds, tileBounds)) {
                LevelManager.setTileAt(tileX, tileY, floorInfo.char, isDreamWorld);
                SoundManager.sfx('wall_break')
            }
        });
    }

    update(deltaTime, player, isDreamWorld, ctx) {
        if (!this.isAlive) return;

        this.updateFlashTimer(deltaTime);

        // Checa se o inimigo deve atuar na dimensão atual
        const currentDimension = isDreamWorld ? 'blue' : 'yellow';
        const isActiveInDimension = (this.dimension === 'both') || (this.dimension === currentDimension);

        // Pausa a IA e o movimento enquanto a dimensão do inimigo está inativa
        if (!isActiveInDimension) return;

        this.animTimer += deltaTime;
        this.attackAnimTimer = Math.max(0, this.attackAnimTimer - deltaTime);

        this.updateSpikeDamage(deltaTime, isDreamWorld);

        //no knockback ele so é empurrado, nao anda nem ataca
        if (Math.hypot(this.knockbackX, this.knockbackY) > 50) {
            this.moveWithCollision(this.knockbackX * deltaTime, this.knockbackY * deltaTime, isDreamWorld);
            //atrito: perde um pouco da velocidade todo frame
            const friction = Math.min(1, deltaTime * 12);
            this.knockbackX -= this.knockbackX * friction;
            this.knockbackY -= this.knockbackY * friction;
            return;
        }

        //acabou o knockback e ta morrendo, entao explode
        if (this.isDying) {
            //antes de explodir toca a animação de morte
            if (ENEMY_SPRITES[this.type] && this.deathTimer < ENEMY_DEATH_TIME) {
                this.deathTimer += deltaTime;
                return;
            }

            spawnExplosion(this.x + this.size / 2, this.y + this.size / 2);
            this.isAlive = false;
            return;
        }

        // Posição central do Inimigo e do Player para cálculo de distância
        const enemyCenterX = this.x + this.size / 2;
        const enemyCenterY = this.y + this.size / 2;
        const playerCenterX = player.x + player.size / 2;
        const playerCenterY = player.y + player.size / 2;

        const distToPlayer = Math.hypot(playerCenterX - enemyCenterX, playerCenterY - enemyCenterY);

        //MOVIMENTO
        if (this.type === 'stalker') {
            const startX = this.x;
            const startY = this.y;

            //ESTADOS
            if (distToPlayer <= this.detectionRadius) {
                // Player entrou no raio -> Perseguir
                this.state = 'chasing';
            } else if (this.state === 'chasing') {
                // Perdeu o track -> Retornar
                this.state = 'returning';
            }

            switch (this.state) {
                case 'chasing': {
                    // Perseguir
                    if (distToPlayer > 0) {
                        const dirX = (playerCenterX - enemyCenterX) / distToPlayer;
                        const dirY = (playerCenterY - enemyCenterY) / distToPlayer;
                        this.moveWithCollision(
                            dirX * this.speed * deltaTime,
                            dirY * this.speed * deltaTime,
                            isDreamWorld
                        );
                    }
                    break;
                }

                case 'returning': {
                    // Retornar
                    const distToSpawn = Math.hypot(this.patrolStart.x - this.x, this.patrolStart.y - this.y);
                    const returnStep = this.speed * deltaTime;

                    if (distToSpawn <= Math.max(5, returnStep)) {
                        // Chegou ao Spawn -> Patrulhar
                        if (this.moveWithCollision(
                            this.patrolStart.x - this.x,
                            this.patrolStart.y - this.y,
                            isDreamWorld
                        )) {
                            this.x = this.patrolStart.x;
                            this.y = this.patrolStart.y;
                            this.patrolTarget = this.patrolEnd;
                            this.state = 'patrolling';
                        }
                    } else {
                        const dirX = (this.patrolStart.x - this.x) / distToSpawn;
                        const dirY = (this.patrolStart.y - this.y) / distToSpawn;

                        this.moveWithCollision(dirX * returnStep, dirY * returnStep, isDreamWorld);
                    }
                    break;
                }

                case 'patrolling': {
                    const deltaX = this.patrolTarget.x - this.x;
                    const deltaY = this.patrolTarget.y - this.y;
                    const distanceToTarget = Math.hypot(deltaX, deltaY);
                    const patrolStep = this.speed * this.patrolSpeedMultiplier * deltaTime;

                    if (distanceToTarget <= patrolStep) {
                        if (this.moveWithCollision(deltaX, deltaY, isDreamWorld)) {
                            this.x = this.patrolTarget.x;
                            this.y = this.patrolTarget.y;
                            this.patrolTarget = this.patrolTarget === this.patrolEnd
                                ? this.patrolStart
                                : this.patrolEnd;
                        }
                    } else {
                        this.moveWithCollision(
                            deltaX / distanceToTarget * patrolStep,
                            deltaY / distanceToTarget * patrolStep,
                            isDreamWorld
                        );
                    }
                    break;
                }
            }

            //olha pra onde andou; se nao saiu do lugar fica no idle
            const movedX = this.x - startX;
            const movedY = this.y - startY;
            this.isMoving = movedX !== 0 || movedY !== 0;
            this.setFacing(movedX, movedY);

        } else if (this.type === 'charger') {
            switch (this.state) {
                case 'patrolling': {
                    if (distToPlayer <= this.detectionRadius) {
                        this.state = 'lock';
                        this.lockTimer = 1.0;
                        //Direção fixa da investida
                        if (distToPlayer > 0) {
                            this.rushDir = {
                                x: (playerCenterX - enemyCenterX) / distToPlayer,
                                y: (playerCenterY - enemyCenterY) / distToPlayer
                            };
                        };
                        this.setFacing(this.rushDir.x, this.rushDir.y); //vira pro player
                        break;
                    }

                    this.setFacing(this.moveDir.x, this.moveDir.y);

                    //Anda na direçaoa tual (hor ou ver)
                    const stepX = this.moveDir.x * this.speed * this.patrolSpeedMultiplier * deltaTime;
                    const stepY = this.moveDir.y * this.speed * this.patrolSpeedMultiplier * deltaTime;
                    const moved = this.moveWithCollision(stepX, stepY, isDreamWorld);

                    //PATRULHA BATEU NA PAREDE
                    if (!moved) {
                        this.moveDir.x *= -1;
                        this.moveDir.y *= -1;
                    }
                    break;
                }

                case 'lock':
                    this.lockTimer -= deltaTime;
                    if (this.lockTimer <= 0) {
                        this.state = 'rush';
                        SoundManager.sfx('charger_rush');
                    }
                    break;

                case 'rush': {
                    const rushSpeed = this.speed * this.rushSpeedMultiplier;
                    const rushStepX = this.rushDir.x * rushSpeed * deltaTime;
                    const rushStepY = this.rushDir.y * rushSpeed * deltaTime;

                    const canRush = this.moveWithCollision(
                        rushStepX,
                        rushStepY,
                        isDreamWorld,
                        bounds => this.breakCrackAtCollision(bounds, isDreamWorld)
                    );

                    //BATEU NA PAREDE
                    if (!canRush) {
                        this.state = 'stunned';
                        this.stunnedTimer = 2.5;
                    }

                    break;
                }

                case 'stunned':
                    this.stunnedTimer -= deltaTime;
                    if (this.stunnedTimer <= 0) {
                        this.state = 'patrolling';
                    }
                    break;
            }
        }

        LevelManager.suffocation(this, isDreamWorld, deltaTime);
        this.checkPlayerCollision(player, deltaTime);
    } // End de update

    draw(ctx, isDreamWorld) {
        if (!this.isAlive) return;

        const currentDimension = isDreamWorld ? 'blue' : 'yellow';
        const isActiveInDimension = (this.dimension === 'both') || (this.dimension === currentDimension);

        //Se for MonoDim em dimensao oposta, nao desenha
        if (!isActiveInDimension) {
            return;
        }

        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;

        //-------------RAIO DE DETECÇÃO (DEBUG)----------------
        /*
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.detectionRadius, 0, Math.PI * 2);
        
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.83)';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        

        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
        */
        //-----------------------------------------------------

        //DESENHO DO INIMIGO
        const sprite = ENEMY_SPRITES[this.type];
        const hasSprite = sprite && imageLoaded(sprite.image);
        const isKnockedBack = Math.hypot(this.knockbackX, this.knockbackY) > 50;
        const isPlayingDeath = this.isDying && !isKnockedBack;

        ctx.save();
        //branco no hit e no voo da morte; a animação de morte em si aparece com as cores normais
        if (this.flashTimer > 0 || (this.isDying && !(hasSprite && isPlayingDeath))) {
            ctx.filter = 'brightness(0) invert(1)';
        }

        if (hasSprite) {
            this.drawSprite(ctx, sprite, isKnockedBack, isPlayingDeath);
        } else {
            ctx.fillStyle = this.dimension === 'both'
                ? '#ff00ff' //DUODIMENSION
                : (this.dimension === 'yellow' ? '#ff9f43' : '#00d2d3'); // DIMENSAO YELLOW : DREAMWORLD

            ctx.fillRect(this.x, this.y, this.size, this.size);
        }
        ctx.restore();

        //sinal Exclamaçao antes do Rush do Charger
        if (this.type === 'charger' && this.state === 'lock' &&
            chargerWarningImage.complete &&
            chargerWarningImage.naturalWidth > 0)
            {
            const indicatorSize = this.size * 0.6;
            const spriteTop = this.y + this.size - ENEMY_DRAW_SIZE; //o sprite passa da hitbox pra cima

            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(
                chargerWarningImage,
                centerX - indicatorSize / 2,
                Math.min(this.y, spriteTop) - indicatorSize - 4,
                indicatorSize,
                indicatorSize
            );
            ctx.restore();
        }
    } // End de draw

    //devolve [animação, frame]
    getAnimation(isKnockedBack, isPlayingDeath) {
        //repete a cada frameTime segundos
        const loop = frameTime => Math.floor(this.animTimer / frameTime) % ENEMY_FRAME_COUNT;
        //progress de 0 a 1, toca uma vez e para no ultimo frame
        const once = progress => Math.min(ENEMY_FRAME_COUNT - 1, Math.floor(progress * ENEMY_FRAME_COUNT));

        if (isPlayingDeath) return ['death', once(this.deathTimer / ENEMY_DEATH_TIME)];

        if (this.type === 'charger') {
            if (isKnockedBack) return ['hit', loop(0.08)];
            if (this.state === 'lock') return ['atk', once(1 - this.lockTimer)]; //o lock dura 1s
            if (this.state === 'rush') return ['walk', loop(0.06)];
            if (this.state === 'patrolling') return ['walk', loop(0.15)];
            return ['idle', loop(0.2)]; //atordoado
        }

        if (isKnockedBack) return ['hit', 0];
        if (this.attackAnimTimer > 0) return ['atk', once(1 - this.attackAnimTimer / STALKER_ATTACK_TIME)];
        if (this.isMoving) return ['walk', loop(this.state === 'chasing' ? 0.1 : 0.15)];
        return ['idle', loop(0.2)];
    }

    drawSprite(ctx, sprite, isKnockedBack, isPlayingDeath) {
        const [animation, frame] = this.getAnimation(isKnockedBack, isPlayingDeath);

        const sourceX = (sprite.anims[animation] * ENEMY_FRAME_COUNT + frame) * ENEMY_FRAME_SIZE;
        const sourceY = (this.facingRow + 1) * ENEMY_FRAME_SIZE; //+1 pula a linha do titulo

        //centralizado na hitbox, com o pé embaixo dela
        const drawX = this.x + this.size / 2 - ENEMY_DRAW_SIZE / 2;
        const drawY = this.y + this.size - ENEMY_DRAW_SIZE;

        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            sprite.image,
            sourceX, sourceY, ENEMY_FRAME_SIZE, ENEMY_FRAME_SIZE,
            drawX, drawY, ENEMY_DRAW_SIZE, ENEMY_DRAW_SIZE
        );
    }

} // End de Enemy ----------------