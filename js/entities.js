const PLAYER_FRAME_SIZE = 16;
const PLAYER_FRAME_COUNT = 3;
const PLAYER_FRAME_DURATION = 0.12;

const SWORD_ATTACK_TIME = 0.2; //tempo do golpe em seg
const SWORD_SWING = 1.2;       //o quanto a espada gira no golpe (radiano)

//slash.png tem 4 frames de 32x16 empilhados
const SLASH_FRAME_WIDTH = 32;
const SLASH_FRAME_HEIGHT = 16;
const SLASH_FRAME_COUNT = 4;

class Player {
    constructor(x, y, size = 45, speed = 230) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = speed;
        this.image = null;
        this.direction = { x: 1, y: 0 }; //facing
        this.isMoving = false;
        this.animationFrame = 0;
        this.animationTimer = 0;

        this.hp = 3;
        this.maxHp = 3;
        this.hitCooldownTimer = 0; //1min
        this.flashTimer = 0; //flash branco qnd toma dano
        this.regeneraTimer = 0; //1min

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

    attack(enemies, isDreamWorld) {
        if (!this.hasSword || this.attackTimer > 0) return false;
        this.swordSide = -this.swordSide; //troca o lado
        this.attackTimer = SWORD_ATTACK_TIME;
        this.slashAngle = this.aimAngle;

        const hitEnemies = enemies.filter(enemy =>
            this.isEnemyInSwordArc(enemy, isDreamWorld)
        );

        if (hitEnemies.length > 0) {
            hitEnemies.forEach(enemy => enemy.takeDamage(1));
            SoundManager.sfx('sword_hit');
        } else {
            SoundManager.sfx('sword_miss');
        }

        return true;
    }

    isEnemyInSwordArc(enemy, isDreamWorld) {
        if (!enemy.isAlive) return false;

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

    getBoundingBox(targetX, targetY){
        //caixa de colisao reduzida manualmente
        const width = this.size * 0.6;
        const height = this.size * 0.3;

        return {
            x: targetX + (this.size - width) / 2,
            y: targetY + this.size - height,
            width,
            height
        };
    }

    takeDamage(amount){
        if (this.hitCooldownTimer <=0){
            this.hp = Math.max(0, this.hp - amount);
            this.hitCooldownTimer = 1.0; //bloqueia por 1seg
            this.flashTimer = 0.15; //pisca branco
            camera.shakeTimer = 0.2; //shake na tela
            SoundManager.sfx('damage');
        }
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

        if (this.flashTimer > 0) {
            this.flashTimer -= deltaTime;
        }

        //ESPADA: gira no golpe e depois volta devagar pro mouse
        if (this.attackTimer > 0) {
            this.attackTimer -= deltaTime;
            const progress = 1 - Math.max(0, this.attackTimer) / SWORD_ATTACK_TIME; //vai de 0 a 1
            this.swordOffset = this.swordSide * SWORD_SWING * (2 * progress - 1);
        } else {
            this.swordOffset -= this.swordOffset * Math.min(1, deltaTime * 15);
        }

        //Renegerar de 1min
        if(this.hp < this.maxHp){
            this.regeneraTimer += deltaTime;
            if(this.regeneraTimer>=40.0){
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


class Enemy {
    constructor(patrolStart, patrolEnd, dimension = 'yellow', type='stalker', options = {}) {
        this.patrolStart = { x: patrolStart.x, y: patrolStart.y };
        this.patrolEnd = { x: patrolEnd.x, y: patrolEnd.y };
        this.patrolTarget = this.patrolEnd; //alterna entre start e end
        this.x = this.patrolStart.x;
        this.y = this.patrolStart.y;
        this.size = options.size || 35;
        
        //define se ele é monoDim.(amarelo/azul) ou duoDim.
        this.dimension = dimension;
        this.type = type; //stalker ou crusher

        const isDuo = this.dimension === 'both';//monoDim, duoDim, both
        this.hp = options.hp || (isDuo ? 2: 1);
        this.atk = (this.type === 'crusher') ? 2 : 1;
        this.speed = options.speed || ((this.type === 'crusher') ? 150 : 80);

        //Estados patrolling, chasing ou returning
        this.state = 'patrolling';
        this.detectionRadius = options.detectionRadius || 180;
        this.isAlive = true;
        this.flashTimer = 0;
        this.playerContactTimer = 0;
        this.isTouchingPlayer = false;
    }

    takeDamage(amount){
        if (!this.isAlive) return;

        this.hp -= amount;
        this.flashTimer = 0.15;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isAlive = false;
            SoundManager.sfx('enemyDeath');
        }
    }

    checkPlayerCollision(player, deltaTime) {
        if (!this.isAlive) return;

        const enemyBounds = {
            x: this.x,
            y: this.y,
            width: this.size,
            height: this.size
        };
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
            return;
        }

        this.playerContactTimer += deltaTime;
        if (this.playerContactTimer >= 1) {
            this.playerContactTimer %= 1;
            player.takeDamage(this.atk);
        }

    }

    moveWithCollision(deltaX, deltaY, isDreamWorld) {
        const boundsX = {
            x: this.x + deltaX,
            y: this.y,
            width: this.size,
            height: this.size
        };
        const canMoveX = !LevelManager.checkMapCollision(boundsX, isDreamWorld);
        if (canMoveX) {
            this.x = boundsX.x;
        }

        const boundsY = {
            x: this.x,
            y: this.y + deltaY,
            width: this.size,
            height: this.size
        };
        const canMoveY = !LevelManager.checkMapCollision(boundsY, isDreamWorld);
        if (canMoveY) {
            this.y = boundsY.y;
        }

        return canMoveX && canMoveY;
    }

    update(deltaTime, player, isDreamWorld, ctx) {
        if (!this.isAlive) return;

        if (this.flashTimer > 0) {
            this.flashTimer = Math.max(0, this.flashTimer - deltaTime);
        }

        // Checa se o inimigo deve atuar na dimensão atual
        const currentDimension = isDreamWorld ? 'blue' : 'yellow';
        const isActiveInDimension = (this.dimension === 'both') || (this.dimension === currentDimension);

        // Se for MonoDim. e o jogador estiver na outra dimensão, CONGELA (Save-State)
        if (!isActiveInDimension) return;

        // Posição central do Inimigo e do Player para cálculo de distância
        const enemyCenterX = this.x + this.size / 2;
        const enemyCenterY = this.y + this.size / 2;
        const playerCenterX = player.x + player.size / 2;
        const playerCenterY = player.y + player.size / 2;

        const distToPlayer = Math.hypot(playerCenterX - enemyCenterX, playerCenterY - enemyCenterY);

        //ESTADOS
        if (distToPlayer <= this.detectionRadius) {
            // Player entrou no raio -> Perseguir
            this.state = 'chasing';
        } else if (this.state === 'chasing') {
            // Perdeu o track -> Retornar
            this.state = 'returning';
        }

        //MOVIMENTO
        if (this.state === 'chasing') {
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

        } else if (this.state === 'returning') {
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

        } else if (this.state === 'patrolling') {
            const deltaX = this.patrolTarget.x - this.x;
            const deltaY = this.patrolTarget.y - this.y;
            const distanceToTarget = Math.hypot(deltaX, deltaY);
            const patrolStep = this.speed * 0.6 * deltaTime;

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
        //-----------------------------------------------------

        //DESENHO DO INIMIGO
        ctx.save();
        if (this.flashTimer > 0) {
            ctx.filter = 'brightness(0) invert(1)';
        }
        ctx.fillStyle = this.dimension === 'both' 
            ? '#ff00ff' //DUODIMENSION
            : (this.dimension === 'yellow' ? '#ff9f43' : '#00d2d3'); // DIMENSAO YELLOW : DREAMWORLD
            
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    } // End de draw

} // End de Enemy ----------------