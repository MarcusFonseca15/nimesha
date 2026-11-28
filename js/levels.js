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

        // Filtra glifos únicos do JSON
        const uniqueGlifos = [...new Set(jsonBlocos.map(b => b.glifo))];
        this.totalTilesToLoad = uniqueGlifos.length;

        if (this.totalTilesToLoad === 0) {
            this.isLoaded = true;
            if (onComplete) onComplete();
            return;
        }

        uniqueGlifos.forEach(glifo => {
            const img = new Image();
            img.src = `assets/tiles/${glifo}.png`;

            img.onload = () => {
                //Gera e salva no cache as 2 versões coloridas na memória
                this.tileCache.yellow[glifo] = this.processPalette(img, PALETTES.yellow);
                this.tileCache.blue[glifo]   = this.processPalette(img, PALETTES.blue);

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
    isSolidAt(pixelX, pixelY, isDreamWorld) {
        if (!this.currentLevelData) return false;

        const tileX = Math.floor(pixelX / this.renderTileSize);
        const tileY = Math.floor(pixelY / this.renderTileSize);

        if (tileX < 0 || tileX >= this.currentLevelData.largura || tileY < 0 || tileY >= this.currentLevelData.altura) {
            return true;
        }

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;
        const charAtPos = mapGrid[tileY][tileX];
        const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

        return blocoInfo ? (blocoInfo.categoria === 'solid' || blocoInfo.categoria === 'void') : false;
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
    }
};