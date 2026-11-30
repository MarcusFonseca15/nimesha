// Mapas de Cores
const PALETTES = {
    yellow: {
        '#ffffff': '#fff275', // Luz
        '#cccccc': '#e1b12c', // Base
        '#888888': '#e59500', // Sombra
        '#444444': '#2f3640'  // Contorno
    },
    blue: {
        '#ffffff': '#ddf8ff', // Luz
        '#cccccc': '#2e86de', // Base
        '#888888': '#6147e2', // Sombra
        '#444444': '#100b3d'  // Contorno
    }
};
const AUTOMATIC_SYMBOLS = ['spikes', 'gem', 'plate', 'exit'];
const INTERACT_SYMBOLS = ['lever', 'sword'];

const LevelManager = {
    currentLevelData: null,
    currentLevelIndex: 1,
    totalLevels: 5,
    renderTileSize: 48, //16px * 3 = 48px na tela

    // CACHE DE SPRITES JÁ PROCESSADOS
    tileCache: {
        yellow: {},
        blue: {}
    },

    tilesLoadedCount: 0,
    totalTilesToLoad: 0,
    isLoaded: false,

    /////////
    debug: true,
    debugTiles: [],//tiles testados no frame atual

    world:{width: 0, height: 0},

    //Manipular paleta da img
    processPalette(img, colorMap) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imgData.data;

        //Hex to RGB
        const paletteTargets = Object.keys(colorMap).map(hexKey => {
            const r = parseInt(hexKey.slice(1, 3), 16);
            const g = parseInt(hexKey.slice(3, 5), 16);
            const b = parseInt(hexKey.slice(5, 7), 16);
            
            const targetHex = colorMap[hexKey];
            const targetR = parseInt(targetHex.slice(1, 3), 16);
            const targetG = parseInt(targetHex.slice(3, 5), 16);
            const targetB = parseInt(targetHex.slice(5, 7), 16);

            return { r, g, b, targetR, targetG, targetB };
        });

        for (let i = 0; i < pixels.length; i += 4) {
            const alpha = pixels[i + 3];
            if (alpha === 0) continue; //pula pixels transparentes

            const pr = pixels[i];
            const pg = pixels[i + 1];
            const pb = pixels[i + 2];

            let closestMatch = null;
            let minDistance = Infinity;

            for (const item of paletteTargets) {
                //Distância Euclidiana de cor
                const dist = Math.abs(pr - item.r) + Math.abs(pg - item.g) + Math.abs(pb - item.b);
                
                // tolerância de 15 tons de variação
                if (dist < minDistance && dist <= 15) {
                    minDistance = dist;
                    closestMatch = item;
                }
            }

            if (closestMatch) {
                pixels[i]     = closestMatch.targetR;
                pixels[i + 1] = closestMatch.targetG;
                pixels[i + 2] = closestMatch.targetB;
            }
        }

        ctx.putImageData(imgData, 0, 0);
        return canvas;
    },

    //carregar sprites do JSON
    initTiles(jsonBlocos, onComplete) {
        this.tileCache = { yellow: {}, blue: {} };
        this.tilesLoadedCount = 0;

        // Filtra símbolos únicos do JSON
        const uniqueSymbols = [...new Set(jsonBlocos.map(b => b.glifo))];
        this.totalTilesToLoad = uniqueSymbols.length;

        if (this.totalTilesToLoad === 0) {
            this.isLoaded = true;
            if (onComplete) onComplete();
            return;
        }

        uniqueSymbols.forEach(symbol => {
            const img = new Image();
            img.src = `assets/tiles/${symbol}.png`;

            img.onload = () => {
                //Gera e salva no cache as 2 versões coloridas na memória
                this.tileCache.yellow[symbol] = this.processPalette(img, PALETTES.yellow);
                this.tileCache.blue[symbol]   = this.processPalette(img, PALETTES.blue);

                this.tilesLoadedCount++;
                if (this.tilesLoadedCount === this.totalTilesToLoad) {
                    this.isLoaded = true;
                    if (onComplete) onComplete();
                }
            };

            //Fallback de cor
            img.onerror = () => {
                this.tilesLoadedCount++;
                if (this.tilesLoadedCount === this.totalTilesToLoad) {
                    this.isLoaded = true;
                    if (onComplete) onComplete();
                }
            };
        });
    },

    //Carrega JSON
    async loadLevel(jsonPath, onComplete) {
        this.isLoaded = false;
        const response = await fetch(jsonPath);
        this.currentLevelData = await response.json();

        //Calcula tamanho do mapa 
        this.world.width = this.currentLevelData.largura * this.renderTileSize;
        this.world.height = this.currentLevelData.altura * this.renderTileSize;

        this.initTiles(this.currentLevelData.blocos, onComplete);

        const playerSpawn = this.currentLevelData.entidades.find(e => e.tipo === 'player');

        return {
            spawnX: playerSpawn ? playerSpawn.x * this.renderTileSize : 100,
            spawnY: playerSpawn ? playerSpawn.y * this.renderTileSize : 100,
            width: this.world.width,
            height: this.world.height
        };
    },

    //Carrega a fase dinamicamente pelo número
    async loadLevelByIndex(levelIndex, onComplete) {
        this.currentLevelIndex = levelIndex;
        const jsonPath = `levels/fase${levelIndex}.json`;
        return await this.loadLevel(jsonPath, onComplete);
    },

    //COLISAO
    isAABBCollision(boundsA, boundsB){
        const AisRight = boundsA.x >= boundsB.x + boundsB.width;
        const AisLeft  = boundsA.x + boundsA.width <= boundsB.x;
        const AisAbove = boundsA.y + boundsA.height <= boundsB.y;
        const AisBelow = boundsA.y >= boundsB.y + boundsB.height;

        return !(AisRight || AisLeft || AisAbove || AisBelow);
    },

    //OBJETOS GATILHO DE COLISÃO AUTOMÁTICA
    checkAutoTriggers(playerBounds, isDreamWorld){
        if(!this.currentLevelData) return;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB:this.currentLevelData.dimensaoA;

        const startTileX = Math.floor(playerBounds.x / this.renderTileSize);
        const endTileX = Math.floor((playerBounds.x + playerBounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(playerBounds.y / this.renderTileSize);
        const endTileY = Math.floor((playerBounds.y + playerBounds.height - 1) / this.renderTileSize);

        for (let tileY = startTileY; tileY <= endTileY; tileY++) {
            for (let tileX = startTileX; tileX <= endTileX; tileX++) {
                if (tileX < 0 || tileX >= this.currentLevelData.largura || tileY < 0 || tileY >= this.currentLevelData.altura) {
                    continue;
                }
            const charAtPos = mapGrid[tileY][tileX];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

                if (blocoInfo && AUTOMATIC_SYMBOLS.includes(blocoInfo.glifo)) {
                    const tileBounds = {
                        x: tileX * this.renderTileSize,
                        y: tileY * this.renderTileSize,
                        width: this.renderTileSize,
                        height: this.renderTileSize
                    };

                    if (this.isAABBCollision(playerBounds, tileBounds)) {
                        this.objectEffect(blocoInfo.glifo, tileX, tileY, isDreamWorld);
                    }
                }
            }
        }
    },

    //OBJETOS DE INTERAÇÃO MANUAL (BOTAO DE AÇÃO)
    checkManualInteraction(playerBounds, isDreamWorld) {
        if (!this.currentLevelData) return false;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;

        // Expande levemente a bounding box para permitir interagir estando rente ao objeto
        const interactBounds = {
            x: playerBounds.x - 4,
            y: playerBounds.y - 4,
            width: playerBounds.width + 8,
            height: playerBounds.height + 8
        };

        const startTileX = Math.floor(interactBounds.x / this.renderTileSize);
        const endTileX = Math.floor((interactBounds.x + interactBounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(interactBounds.y / this.renderTileSize);
        const endTileY = Math.floor((interactBounds.y + interactBounds.height - 1) / this.renderTileSize);

        for (let tileY = startTileY; tileY <= endTileY; tileY++) {
            for (let tileX = startTileX; tileX <= endTileX; tileX++) {
                if (tileX < 0 || tileX >= this.currentLevelData.largura || tileY < 0 || tileY >= this.currentLevelData.altura) {
                    continue;
                }

                const charAtPos = mapGrid[tileY][tileX];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

                if (blocoInfo && INTERACT_SYMBOLS.includes(blocoInfo.glifo)) {
                    const tileBounds = {
                        x: tileX * this.renderTileSize,
                        y: tileY * this.renderTileSize,
                        width: this.renderTileSize,
                        height: this.renderTileSize
                    };

                    if (this.isAABBCollision(interactBounds, tileBounds)) {
                        this.objectEffect(blocoInfo.glifo, tileX, tileY, isDreamWorld);
                        return true; //Interagiu com sucesso
                    }
                }
            }
        }

        return false;
    },

    //TROCAR OBJETO
    setTileAt(tileX, tileY, newChar, isDreamWorld) {
        if (!this.currentLevelData) return;
        const gridKey = isDreamWorld ? 'dimensaoB' : 'dimensaoA';
        const row = this.currentLevelData[gridKey][tileY];
        this.currentLevelData[gridKey][tileY] = row.substring(0, tileX) + newChar + row.substring(tileX + 1);
    },

    checkMapCollision(bounds, isDreamWorld) {
        if(!this.currentLevelData) return false;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;

        const startTileX = Math.floor(bounds.x / this.renderTileSize);
        const endTileX = Math.floor((bounds.x + bounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(bounds.y / this.renderTileSize);
        const endTileY = Math.floor((bounds.y + bounds.height - 1) / this.renderTileSize);

        let hasCollision = false;

        for (let tileY = startTileY; tileY <= endTileY; tileY++){
            for(let tileX = startTileX; tileX <= endTileX; tileX++){
                if (tileX < 0 || tileX >= this.currentLevelData.largura || tileY < 0 || tileY >= this.currentLevelData.altura) {
                    hasCollision = true;
                    continue;
                }

                const charAtPos = mapGrid[tileY][tileX];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

                const isSolid = blocoInfo && (
                    blocoInfo.categoria === 'solid' || blocoInfo.categoria === 'void'
                );

                const tileBounds = {
                    x: tileX * this.renderTileSize,
                    y: tileY * this.renderTileSize,
                    width: this.renderTileSize,
                    height: this.renderTileSize
                };

                // (debug) caixa no tile sólido que colide com a AABB
                if (this.debug && isSolid && this.isAABBCollision(bounds, tileBounds)) {
                    this.debugTiles.push(tileBounds);
                }

                if (isSolid && this.isAABBCollision(bounds, tileBounds)){
                    hasCollision = true;
                }
            }
        }

        return hasCollision;
    },

    //--------------EFEITOS DE OBJETOS -------------------
    objectEffect(symbol, tileX, tileY, isDreamWorld) {
        switch (symbol) {
            // AUTOMÁTICOS
            case 'spikes':
                //DANO
                SoundManager.sfx('damage');
                //player.takeHazardDamage(0.016);
                break;

            case 'gem':
                //cristalCount++
                //Remover cristal e transforma em chão.
                const floorInfo = this.currentLevelData.blocos.find(b => b.categoria === 'floor');
                this.setTileAt(tileX, tileY, floorInfo.char, isDreamWorld);
                SoundManager.sfx('gem_collect');
                break;

            case 'plate':
                //abrir portao temporariamente
                break;

            case 'exit':
                //avançar fase
                break;

            case 'lever':
                //alternar estado
                //abrir portão 'd'
                break;

            case 'sword':
                //equipar espada
                //remover espada e trasngorma em chao
                // this.setTileAt(tileX, tileY, '.', isDreamWorld);
                break;
        }
            
    },

    //RENDERIZAR MAPA DA DIMENSÃO ATIVA
    drawMap(ctx, isDreamWorld) {
        if (!this.currentLevelData) return;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;
        const currentCache = isDreamWorld ? this.tileCache.blue : this.tileCache.yellow;

        //COR DO CHÃO PARA OBJETOS FUNDO TRANSPARENTE QUE FICAM NO CHAÕ
        const floorInfo = this.currentLevelData.blocos.find(b => b.categoria === 'floor');
        const floorSprite = floorInfo ? currentCache[floorInfo.glifo] : null;

        ctx.imageSmoothingEnabled = false;

        for (let y = 0; y < this.currentLevelData.altura; y++) {
            for (let x = 0; x < this.currentLevelData.largura; x++) {
                const charAtPos = mapGrid[y][x];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

                if (blocoInfo) {
                    const posX = x * this.renderTileSize;
                    const posY = y * this.renderTileSize;
                    const cachedSprite = currentCache[blocoInfo.glifo];

                    if (blocoInfo.categoria === 'object' || blocoInfo.categoria === 'hazard') {
                        if (floorSprite) {
                            ctx.drawImage(floorSprite, posX, posY, this.renderTileSize, this.renderTileSize);
                        } else if (floorInfo) {
                            ctx.fillStyle = floorInfo.cor;
                            ctx.fillRect(posX, posY, this.renderTileSize, this.renderTileSize);
                        }
                    }

                    if (cachedSprite) {
                        ctx.drawImage(cachedSprite, posX, posY, this.renderTileSize, this.renderTileSize);
                    } else {
                        //FALLBACK DE COR
                        ctx.fillStyle = blocoInfo.cor;
                        ctx.fillRect(posX, posY, this.renderTileSize, this.renderTileSize);
                    }
                }
            }
        }

        // (debug) desenha os tiles sólidos que colidiram com a AABB após pintar o mapa
        if (this.debug && this.debugTiles.length > 0) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.85)';
            ctx.lineWidth = 2;
            for (const tileBounds of this.debugTiles) {
                ctx.strokeRect(tileBounds.x, tileBounds.y, tileBounds.width, tileBounds.height);
            }
            ctx.restore();
            this.debugTiles = []; // Limpa para o próximo frame
        }
    }
};