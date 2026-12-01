const PLAYER_FRAME_SIZE = 16;
const PLAYER_FRAME_COUNT = 3;
const PLAYER_FRAME_DURATION = 0.12;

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
        this.regeneraTimer = 0; //1min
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
        if (this.image && this.image.complete && this.image.naturalWidth > 0) {
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            const sourceX = this.animationFrame * PLAYER_FRAME_SIZE;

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
    } // End de draw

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
        this.playerContactTimer = 0;
        this.isTouchingPlayer = false;
    }

    takeDamage(amount){
        if (!this.isAlive) return;

        this.hp -= amount;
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
        ctx.fillStyle = this.dimension === 'both' 
            ? '#ff00ff' //DUODIMENSION
            : (this.dimension === 'yellow' ? '#ff9f43' : '#00d2d3'); // DIMENSAO YELLOW : DREAMWORLD
            
        ctx.fillRect(this.x, this.y, this.size, this.size);
    } // End de draw

} // End de Enemy ----------------