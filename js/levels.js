// Mapas de Cores
const PALETTES = {
    yellow: {
        '#ffffff': '#fff275', // Luz
        '#cccccc': '#e1b12c', // Base
        '#888888': '#e59500', // Sombra
        '#444444': '#2f3640', // Contorno

        // Tileset de outono: um cinza por cor do atlas original (cor exata)
        '#060606': '#030201',
        '#080808': '#0a081a',
        '#0b0b0b': '#120b07',
        '#0d0d0d': '#341f11',
        '#0f0f0f': '#44162a',
        '#121212': '#35273a',
        '#141414': '#412838',
        '#161616': '#3e3026',
        '#191919': '#64162c',
        '#1b1b1b': '#53341e',
        '#1d1d1d': '#5e3518',
        '#202020': '#523d4c',
        '#222222': '#85162d',
        '#242424': '#6d4122',
        '#272727': '#664d58',
        '#292929': '#7a4c2c',
        '#2b2b2b': '#7c4f2f',
        '#2e2e2e': '#834c48',
        '#303030': '#78525e',
        '#323232': '#994900',
        '#353535': '#b61b22',
        '#373737': '#046f8f',
        '#393939': '#9e4831',
        '#515151': '#9d5622',
        '#535353': '#8f6669',
        '#555555': '#886b6d',
        '#585858': '#ac593f',
        '#5a5a5a': '#a6602e',
        '#5c5c5c': '#896f5e',
        '#5f5f5f': '#bf4b2e',
        '#616161': '#ae612b',
        '#636363': '#9c6c49',
        '#666666': '#d82f2c',
        '#686868': '#a76a13',
        '#6a6a6a': '#a46a41',
        '#6d6d6d': '#008da6',
        '#6f6f6f': '#bd6322',
        '#717171': '#b36d02',
        '#747474': '#b16e68',
        '#767676': '#b37808',
        '#787878': '#f33212',
        '#7b7b7b': '#bb7a4d',
        '#7d7d7d': '#e25c2d',
        '#949494': '#c47c68',
        '#979797': '#bf8509',
        '#999999': '#0dabad',
        '#9b9b9b': '#ab8f85',
        '#9e9e9e': '#aa978a',
        '#a0a0a0': '#fd6729',
        '#a2a2a2': '#c79405',
        '#a5a5a5': '#639bff',
        '#a7a7a7': '#f47702',
        '#a9a9a9': '#58add1',
        '#acacac': '#cd9a08',
        '#aeaeae': '#e28f56',
        '#b0b0b0': '#cf9e00',
        '#b3b3b3': '#cba712',
        '#b5b5b5': '#d2a508',
        '#b7b7b7': '#d2a703',
        '#bababa': '#ff8e5c',
        '#bcbcbc': '#d6ae09',
        '#bebebe': '#68c7e0',
        '#c1c1c1': '#c8b4a6',
        '#d8d8d8': '#dbb50c',
        '#dadada': '#dfbc0c',
        '#dddddd': '#debd03',
        '#dfdfdf': '#e0c507',
        '#e1e1e1': '#e5c614',
        '#e4e4e4': '#d6c4ad',
        '#e6e6e6': '#f0bf70',
        '#e8e8e8': '#dbcab2',
        '#ebebeb': '#eed039',
        '#ededed': '#f7cd7e',
        '#efefef': '#eed8c9',
        '#f2f2f2': '#ffe85d',
        '#f4f4f4': '#f2edd1',
        '#a8a8a8': '#c19c49'
    },
    blue: {
        '#ffffff': '#ddf8ff', // Luz
        '#cccccc': '#2e86de', // Base
        '#888888': '#6147e2', // Sombra
        '#444444': '#100b3d', // Contorno

        // Tileset de outono no DreamWorld: mesma claridade relativa ao chão
        // da versão amarela; tons quentes (sombras) puxam para o roxo
        '#060606': '#020204',
        '#080808': '#0e0412',
        '#0b0b0b': '#09080f',
        '#0d0d0d': '#1a172c',
        '#0f0f0f': '#2b0f34',
        '#121212': '#281b2d',
        '#141414': '#2c1c32',
        '#161616': '#232331',
        '#191919': '#3d0f4b',
        '#1b1b1b': '#292746',
        '#1d1d1d': '#2d2850',
        '#202020': '#392c3e',
        '#222222': '#500e63',
        '#242424': '#36305c',
        '#272727': '#45374a',
        '#292929': '#3e3866',
        '#2b2b2b': '#3f3b67',
        '#2e2e2e': '#51365f',
        '#303030': '#4f3b57',
        '#323232': '#473685',
        '#353535': '#68108b',
        '#373737': '#014d77',
        '#393939': '#57357c',
        '#515151': '#4c4086',
        '#535353': '#5e4965',
        '#555555': '#5b4d60',
        '#585858': '#5f4187',
        '#5a5a5a': '#51478c',
        '#5c5c5c': '#52516a',
        '#5f5f5f': '#683797',
        '#616161': '#554893',
        '#636363': '#525080',
        '#666666': '#7b1fa6',
        '#686868': '#444f98',
        '#6a6a6a': '#544e88',
        '#6d6d6d': '#12608f',
        '#6f6f6f': '#5b49a0',
        '#717171': '#4951a3',
        '#747474': '#6f4f80',
        '#767676': '#4359a7',
        '#787878': '#8422c1',
        '#7b7b7b': '#615a9a',
        '#7d7d7d': '#7843b6',
        '#949494': '#735a94',
        '#979797': '#4463b4',
        '#999999': '#2072a6',
        '#9b9b9b': '#6e677e',
        '#9e9e9e': '#6d6d80',
        '#a0a0a0': '#844bce',
        '#a2a2a2': '#3e6ec1',
        '#a5a5a5': '#0477b4',
        '#a7a7a7': '#7458d1',
        '#a9a9a9': '#3a79a7',
        '#acacac': '#3f72c7',
        '#aeaeae': '#7469ba',
        '#b0b0b0': '#3c75cb',
        '#b3b3b3': '#2d7ccd',
        '#b5b5b5': '#397ad0',
        '#b7b7b7': '#357cd2',
        '#bababa': '#8968cc',
        '#bcbcbc': '#3181d8',
        '#bebebe': '#4b8ab7',
        '#c1c1c1': '#818295',
        '#d8d8d8': '#2e86de',
        '#dadada': '#2e90ea',
        '#dddddd': '#2891eb',
        '#dfdfdf': '#209cf6',
        '#e1e1e1': '#309ffa',
        '#e4e4e4': '#919ab2',
        '#e6e6e6': '#7b9ae1',
        '#e8e8e8': '#99a3bb',
        '#ebebeb': '#59afff',
        '#ededed': '#89aef3',
        '#efefef': '#bbbbd1',
        '#f2f2f2': '#a1d2ff',
        '#f4f4f4': '#c3d9ed',
        '#a8a8a8': '#4b73b2'
    }
};
const AUTOMATIC_SYMBOLS = ['spikes', 'gem', 'open_final_gate'];
const INTERACT_SYMBOLS = ['lever', 'sword'];

const LevelManager = {
    currentLevelData: null,
    currentLevelIndex: 1,
    totalLevels: 4,
    totalGems: 0,
    renderTileSize: 48, //16px * 3 = 48px na tela
    activatedLeverTargets: new Set(),
    activatedLevers: new Set(),
    activePressurePlateTargets: new Set(),
    activePressurePlates: new Set(),
    pressurePlateReleaseTimers: new Map(),
    levelTransitionPending: false,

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
        //reaproveita o cache, senao no restart aparece as cores solidas
        this.tilesLoadedCount = 0;

        // Filtra símbolos únicos do JSON
        // (blocos animados também carregam os sprites de cada quadro em "frames")
        const allSymbols = [];
        jsonBlocos.forEach(b => {
            allSymbols.push(b.glifo);
            if (b.frames) {
                allSymbols.push(...b.frames);
            }
        });
        //só carrega os que ainda não tão no cache
        const uniqueSymbols = [...new Set(allSymbols)].filter(symbol => !this.tileCache.yellow[symbol]);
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
        //contagem de gemas
        const gemGrids = [
            this.currentLevelData.dimensaoA,
            this.currentLevelData.dimensaoB
        ];
        this.totalGems = gemGrids.reduce(
            (total, grid) => total + grid.reduce(
                (gridTotal, row) => gridTotal + row.split('k').length - 1,
                0
            ),
            0
        );
        this.activatedLeverTargets.clear();
        this.activatedLevers.clear();
        this.activePressurePlateTargets.clear();
        this.activePressurePlates.clear();
        this.pressurePlateReleaseTimers.clear();
        if (player.crystalCount >= this.totalGems) this.openFinalGate();

        //Calcula tamanho do mapa 
        this.world.width = this.currentLevelData.largura * this.renderTileSize;
        this.world.height = this.currentLevelData.altura * this.renderTileSize;

        this.initTiles(this.currentLevelData.blocos, onComplete);

        const playerSpawn = this.currentLevelData.entidades.find(e => e.tipo === 'player');

        const loadedEnemies = [];
        const enemyEntidades = this.currentLevelData.entidades.filter(
            e => e.tipo === 'chaser' || e.tipo === 'charger' || e.tipo === 'patrol'
        );

        //Instancia inimigos
        enemyEntidades.forEach(entidad => {
            const startX = entidad.x * this.renderTileSize;
            const startY = entidad.y * this.renderTileSize;

            // Ponto Final da Rota
            let endX = startX;
            let endY = startY;

            if (entidad.rota && entidad.rota.length > 0) {
                endX = entidad.rota[0].x * this.renderTileSize;
                endY = entidad.rota[0].y * this.renderTileSize;
            }

            //tipo de dimensao
            let dimension = 'both';
            if (entidad.soExisteEm === 'A') dimension = 'yellow';
            if (entidad.soExisteEm === 'B') dimension = 'blue';

            let enemyType = 'stalker';
            if (entidad.tipo === 'charger') enemyType = 'charger';

            //posiciona no mapa
            const enemy = new Enemy(
                { x: startX, y: startY },
                { x: endX, y: endY },
                dimension,
                enemyType
            );

            loadedEnemies.push(enemy);
        });

        return {
            spawnX: playerSpawn ? playerSpawn.x * this.renderTileSize : 100,
            spawnY: playerSpawn ? playerSpawn.y * this.renderTileSize : 100,
            enemies: loadedEnemies,
            width: this.world.width,
            height: this.world.height
        };
    },

    //Carrega a fase dinamicamente pelo número
    async loadLevelByIndex(levelIndex, onComplete) {
        const jsonPath = `levels/fase${levelIndex}.json`;
        const levelInfo = await this.loadLevel(jsonPath, onComplete);
        this.currentLevelIndex = levelIndex;
        return levelInfo;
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
    checkAutoTriggers(entityBounds, isDreamWorld, entity = player){
        if(!this.currentLevelData) return;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB:this.currentLevelData.dimensaoA;
        const isPlayer = entity === player;
        let isInsideSpikes = false;
        let isInsideOpenFinalGate = false;

        const startTileX = Math.floor(entityBounds.x / this.renderTileSize);
        const endTileX = Math.floor((entityBounds.x + entityBounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(entityBounds.y / this.renderTileSize);
        const endTileY = Math.floor((entityBounds.y + entityBounds.height - 1) / this.renderTileSize);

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

                    if (this.isAABBCollision(entityBounds, tileBounds)) {
                        if (!isPlayer) {
                            if (blocoInfo.glifo === 'spikes') isInsideSpikes = true;
                            continue;
                        }

                        //passar pelo portao final passa fase
                        if (blocoInfo.glifo === 'open_final_gate') {
                            isInsideOpenFinalGate = true;
                        }
                        this.objectEffect(blocoInfo.glifo, tileX, tileY, isDreamWorld);
                    }
                }
            }
        }

        if (isPlayer && !isInsideOpenFinalGate) this.levelTransitionPending = false;
        return isInsideSpikes;
    },

    //OBJETOS DE INTERAÇÃO MANUAL (BOTAO DE AÇÃO)
    //onlyCheck so checa se tem algo perto (pro aviso da tecla E), nao ativa
    checkManualInteraction(playerBounds, isDreamWorld, onlyCheck = false) {
        if (!this.currentLevelData) return false;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;

        //aumenta a hitbox pra poder interagir de perto
        const range = 24; //alcance em px
        const interactBounds = {
            x: playerBounds.x - range,
            y: playerBounds.y - range,
            width: playerBounds.width + range * 2,
            height: playerBounds.height + range * 2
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
                        if (!onlyCheck) {
                            this.objectEffect(blocoInfo.glifo, tileX, tileY, isDreamWorld);
                        }
                        return true; //Interagiu com sucesso
                    }
                }
            }
        }

        return false;
    },

    getNearbyGateHint(playerBounds, isDreamWorld) {
        if (!this.currentLevelData) return null;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;
        const range = 24;
        const interactBounds = {
            x: playerBounds.x - range,
            y: playerBounds.y - range,
            width: playerBounds.width + range * 2,
            height: playerBounds.height + range * 2
        };
        const startTileX = Math.floor(interactBounds.x / this.renderTileSize);
        const endTileX = Math.floor((interactBounds.x + interactBounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(interactBounds.y / this.renderTileSize);
        const endTileY = Math.floor((interactBounds.y + interactBounds.height - 1) / this.renderTileSize);
        let isNearGate = false;

        for (let tileY = startTileY; tileY <= endTileY; tileY++) {
            for (let tileX = startTileX; tileX <= endTileX; tileX++) {
                if (tileX < 0 || tileX >= this.currentLevelData.largura ||
                    tileY < 0 || tileY >= this.currentLevelData.altura) {
                    continue;
                }

                const block = this.currentLevelData.blocos.find(
                    item => item.char === mapGrid[tileY][tileX]
                );
                if (!block || (block.glifo !== 'gate' && block.glifo !== 'final_gate')) continue;

                const tileBounds = {
                    x: tileX * this.renderTileSize,
                    y: tileY * this.renderTileSize,
                    width: this.renderTileSize,
                    height: this.renderTileSize
                };
                if (!this.isAABBCollision(interactBounds, tileBounds)) continue;

                if (block.glifo === 'final_gate') {
                    return ['Colete todas as gemas', 'para abrir o portão'];
                }
                isNearGate = true;
            }
        }

        return isNearGate ? ['Encontre a alavanca', 'para abrir o portão'] : null;
    },

    //TROCAR OBJETO
    setTileAt(tileX, tileY, newChar, isDreamWorld) {
        if (!this.currentLevelData) return;
        const gridKey = isDreamWorld ? 'dimensaoB' : 'dimensaoA';
        const row = this.currentLevelData[gridKey][tileY];
        this.currentLevelData[gridKey][tileY] = row.substring(0, tileX) + newChar + row.substring(tileX + 1);
    },

    setInteractiveTargetState(target, isActive) {
        const levelData = this.currentLevelData;
        if (!target || target.tipo !== 'gate' || target.glifo !== 'gate' ||
            target.glifoAtivado !== 'open_gate' || !Array.isArray(target.dimensoes) ||
            !Array.isArray(target.tiles) || target.dimensoes.length === 0 || target.tiles.length === 0) {
            console.error('Alavancas e placas só podem ativar gates comuns.');
            return false;
        }

        const targetGlyph = isActive ? target.glifoAtivado : target.glifo;
        const targetBlock = levelData.blocos.find(block => block.glifo === targetGlyph);
        if (!targetBlock || typeof targetBlock.char !== 'string') {
            console.error(`Não existe bloco para o glifo "${targetGlyph}".`);
            return false;
        }

        const hasValidTarget = target.dimensoes.every(targetDimension =>
            (targetDimension === 'A' || targetDimension === 'B') &&
            target.tiles.every(tile => {
                const grid = targetDimension === 'B' ? levelData.dimensaoB : levelData.dimensaoA;
                return tile && Number.isInteger(tile.x) && Number.isInteger(tile.y) &&
                    tile.x >= 0 && tile.x < levelData.largura &&
                    tile.y >= 0 && tile.y < levelData.altura &&
                    Array.isArray(grid) && typeof grid[tile.y] === 'string' &&
                    tile.x < grid[tile.y].length;
            })
        );
        if (!hasValidTarget) {
            console.error(`Alvo interativo "${target.uid}" tem coordenadas ou dimensões inválidas.`);
            return false;
        }

        for (const targetDimension of target.dimensoes) {
            for (const tile of target.tiles) {
                const grid = targetDimension === 'B' ? levelData.dimensaoB : levelData.dimensaoA;
                if (grid[tile.y][tile.x] !== targetBlock.char) {
                    this.setTileAt(tile.x, tile.y, targetBlock.char, targetDimension === 'B');
                }
            }
        }
        return true;
    },

    activateInteractiveTarget(sourceType, tileX, tileY, isDreamWorld) {
        const levelData = this.currentLevelData;
        const interactiveObjects = levelData && levelData.objetosInterativos;
        const dimension = isDreamWorld ? 'B' : 'A';

        if (!Array.isArray(interactiveObjects)) {
            console.error('Não encontrou objeto interativo nessa fase');
            return false;
        }

        const source = interactiveObjects.find(object =>
            object.tipo === sourceType &&
            object.x === tileX &&
            object.y === tileY &&
            Array.isArray(object.dimensoes) &&
            object.dimensoes.includes(dimension)
        );
        if (!source || typeof source.alvo !== 'string') {
            console.error(`Interactive object ${sourceType} at ${dimension} (${tileX}, ${tileY}) nao tem UID.`);
            return false;
        }

        const target = interactiveObjects.find(object => object.uid === source.alvo);
        if (!target || target.tipo !== 'gate' || target.glifo !== 'gate' ||
            target.glifoAtivado !== 'open_gate') {
            console.error(`Alavancas não podem ativar o alvo "${source.alvo}".`);
            return false;
        }

        const activeBlock = levelData.blocos.find(block => block.glifo === target.glifoAtivado);
        const targetTile = target.tiles && target.tiles[0];
        const targetGrid = isDreamWorld ? levelData.dimensaoB : levelData.dimensaoA;
        if (!activeBlock || typeof activeBlock.char !== 'string' ||
            !targetTile || !Number.isInteger(targetTile.x) || !Number.isInteger(targetTile.y) ||
            !Array.isArray(targetGrid) || typeof targetGrid[targetTile.y] !== 'string' ||
            targetTile.x < 0 || targetTile.x >= targetGrid[targetTile.y].length) {
            console.error(`Alvo interativo "${target.uid}" tem coordenadas inválidas.`);
            return false;
        }

        const shouldActivate = targetGrid[targetTile.y][targetTile.x] === activeBlock.char
            ? false
            : true;
        if (!this.setInteractiveTargetState(target, shouldActivate)) return false;
        if (shouldActivate) {
            this.activatedLeverTargets.add(target.uid);
            this.activatedLevers.add(source.uid);
        } else {
            this.activatedLeverTargets.delete(target.uid);
            this.activatedLevers.delete(source.uid);
        }
        return true;
    },

    updatePressurePlateTargets(entityBounds, isDreamWorld, deltaTime) {
        const interactiveObjects = this.currentLevelData && this.currentLevelData.objetosInterativos;
        if (!Array.isArray(interactiveObjects)) return;

        if (!Array.isArray(entityBounds)) {
            console.error('As hitboxes das entidades devem ser fornecidas como uma lista.');
            return;
        }
        if (!Number.isFinite(deltaTime) || deltaTime < 0) {
            console.error('O deltaTime das placas de pressão deve ser um número não negativo.');
            return;
        }

        const dimension = isDreamWorld ? 'B' : 'A';
        const pressedPlates = new Set();
        const platesByUid = new Map();
        for (const source of interactiveObjects) {
            if (source.tipo !== 'plate') continue;
            if (typeof source.uid !== 'string' || source.uid.length === 0) {
                console.error('Cada placa de pressão precisa de um UID.');
                continue;
            }
            platesByUid.set(source.uid, source);
            if (!Array.isArray(source.dimensoes) || !source.dimensoes.includes(dimension)) continue;

            const plateBounds = {
                x: source.x * this.renderTileSize,
                y: source.y * this.renderTileSize,
                width: this.renderTileSize,
                height: this.renderTileSize
            };
            if (entityBounds.some(bounds => this.isAABBCollision(bounds, plateBounds))) {
                pressedPlates.add(source.uid);
            }
        }

        for (const plateUid of pressedPlates) {
            if (!this.activePressurePlates.has(plateUid)) {
                SoundManager.sfx('plate_press');
            }
            this.activePressurePlates.add(plateUid);
            this.pressurePlateReleaseTimers.delete(plateUid);
        }
        for (const plateUid of [...this.activePressurePlates]) {
            if (pressedPlates.has(plateUid)) continue;

            const source = platesByUid.get(plateUid);
            if (!source) {
                console.error(`Placa de pressão "${plateUid}" não encontrada.`);
                continue;
            }
            if (!Number.isFinite(source.release_time) || source.release_time < 0) {
                console.error(`A placa "${plateUid}" precisa de um release_time não negativo.`);
                continue;
            }

            let remainingTime = this.pressurePlateReleaseTimers.get(plateUid);
            if (remainingTime === undefined) {
                remainingTime = source.release_time;
            }
            remainingTime -= deltaTime;

            if (remainingTime <= 0) {
                this.activePressurePlates.delete(plateUid);
                this.pressurePlateReleaseTimers.delete(plateUid);
                SoundManager.sfx('plate_release');
            } else {
                this.pressurePlateReleaseTimers.set(plateUid, remainingTime);
            }
        }

        const pressedTargets = new Set();
        for (const plateUid of this.activePressurePlates) {
            const source = platesByUid.get(plateUid);
            if (source && typeof source.alvo === 'string') {
                pressedTargets.add(source.alvo);
            }
        }

        const targetsToUpdate = new Set([
            ...this.activePressurePlateTargets,
            ...pressedTargets
        ]);
        const previouslyPressedTargets = this.activePressurePlateTargets;
        this.activePressurePlateTargets = pressedTargets;

        for (const targetUid of targetsToUpdate) {
            const wasActive = previouslyPressedTargets.has(targetUid) ||
                this.activatedLeverTargets.has(targetUid);
            const isActive = pressedTargets.has(targetUid) ||
                this.activatedLeverTargets.has(targetUid);
            if (wasActive === isActive) continue;

            const target = interactiveObjects.find(object => object.uid === targetUid);
            this.setInteractiveTargetState(target, isActive);
        }
    },

    openFinalGate() {
        const levelData = this.currentLevelData;
        if (!levelData) return false;

        const closedGate = levelData.blocos.find(block => block.glifo === 'final_gate');
        const openGate = levelData.blocos.find(block => block.glifo === 'open_final_gate');
        if (!closedGate || !openGate) {
            console.error('A fase precisa definir final_gate e open_final_gate.');
            return false;
        }

        for (const [gridKey, isDreamWorld] of [['dimensaoA', false], ['dimensaoB', true]]) {
            const grid = levelData[gridKey];
            for (let tileY = 0; tileY < grid.length; tileY++) {
                for (let tileX = 0; tileX < grid[tileY].length; tileX++) {
                    if (grid[tileY][tileX] === closedGate.char) {
                        this.setTileAt(tileX, tileY, openGate.char, isDreamWorld);
                    }
                }
            }
        }
        return true;
    },

    //AVANÇAR DE FASE
    advanceToNextLevel() {
        if (this.levelTransitionPending) return;

        const nextLevelIndex = this.currentLevelIndex + 1;
        if (nextLevelIndex > this.totalLevels) {
            this.levelTransitionPending = true;
            gameState = GAME_STATE.VICTORY;
            return;
        }

        this.levelTransitionPending = true;
        loadLevelNumber(nextLevelIndex)
            .then(() => {
                player.crystalCount = 0;
            })
            .catch(error => {
                console.error(`Não foi possível carregar a fase ${nextLevelIndex}:`, error);
            });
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
                player.takeDamage(1);
                break;

            case 'gem':
                //Remover cristal e transforma em chão.
                const floorInfo = this.currentLevelData.blocos.find(b => b.categoria === 'floor');
                this.setTileAt(tileX, tileY, floorInfo.char, isDreamWorld);
                player.crystalCount += 1;
                SoundManager.sfx('gem_collect');
                if (player.crystalCount >= this.totalGems) this.openFinalGate();
                break;

            case 'open_final_gate':
                this.advanceToNextLevel();
                break;

            case 'lever':
                this.activateInteractiveTarget('lever', tileX, tileY, isDreamWorld);
                SoundManager.sfx('lever');
                break;

            case 'sword':
                //pega a espada
                player.hasSword = true;
                SoundManager.sfx('sword_grab');

                //tira a espada do mapa e vira chao
                const floorChar = this.currentLevelData.blocos.find(b => b.categoria === 'floor').char;
                const swordChar = isDreamWorld ? this.currentLevelData.dimensaoB[tileY][tileX] : this.currentLevelData.dimensaoA[tileY][tileX];
                if (this.currentLevelData.dimensaoA[tileY][tileX] === swordChar) {
                    this.setTileAt(tileX, tileY, floorChar, false);
                }
                if (this.currentLevelData.dimensaoB[tileY][tileX] === swordChar) {
                    this.setTileAt(tileX, tileY, floorChar, true);
                }
                break;
        }
            
    },
    
    //ANIMAÇÃO DE TILES (ex: folhinhas)
    //cada tile usa a posição (x, y) pra ter um atraso e uma velocidade próprios,
    //assim os tiles iguais não ficam sincronizados
    getAnimationFrame(bloco, x, y) {
        const time = performance.now() / 1000; //segundos

        const frameDuration = 0.18 + ((x * 7 + y * 13) % 5) * 0.04; //entre 0.18s e 0.34s por quadro
        const delay = ((x * 31 + y * 17) % 10) / 10;                 //começa em um ponto diferente do ciclo

        const frame = Math.floor(time / frameDuration + delay * bloco.frames.length) % bloco.frames.length;
        return bloco.frames[frame];
    },

    suffocation(entity, isDreamWorld, deltaTime) {
        if (!this.currentLevelData || !entity || entity.isAlive === false || entity.hp <= 0) return;

        const bounds = typeof entity.getBoundingBox === 'function'
            ? entity.getBoundingBox(entity.x, entity.y)
            : { x: entity.x, y: entity.y, width: entity.size, height: entity.size };
        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;
        const startTileX = Math.floor(bounds.x / this.renderTileSize);
        const endTileX = Math.floor((bounds.x + bounds.width - 1) / this.renderTileSize);
        const startTileY = Math.floor(bounds.y / this.renderTileSize);
        const endTileY = Math.floor((bounds.y + bounds.height - 1) / this.renderTileSize);
        let isInsideLethalTile = false;
        const isPlayer = entity instanceof Player;

        for (let tileY = startTileY; tileY <= endTileY && !isInsideLethalTile; tileY++) {
            for (let tileX = startTileX; tileX <= endTileX; tileX++) {
                if (tileX < 0 || tileX >= this.currentLevelData.largura ||
                    tileY < 0 || tileY >= this.currentLevelData.altura) {
                    continue;
                }

                const charAtPos = mapGrid[tileY][tileX];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);
                if (blocoInfo && (blocoInfo.categoria === 'solid' || blocoInfo.categoria === 'void')) {
                    const tileBounds = {
                        x: tileX * this.renderTileSize,
                        y: tileY * this.renderTileSize,
                        width: this.renderTileSize,
                        height: this.renderTileSize
                    };
                    if (this.isAABBCollision(bounds, tileBounds)) {
                        isInsideLethalTile = true;
                        break;
                    }
                }
            }
        }

        if (!isInsideLethalTile) return;

        //morre na hora, player perde todo HP e o inimigo explode
        if (isPlayer) {
            entity.die();
        } else {
            entity.takeDamage(entity.hp);
        }
    },
    //RENDERIZAR MAPA DA DIMENSÃO ATIVA
    drawMap(ctx, isDreamWorld) {
        if (!this.currentLevelData) return;

        const mapGrid = isDreamWorld ? this.currentLevelData.dimensaoB : this.currentLevelData.dimensaoA;
        const currentCache = isDreamWorld ? this.tileCache.blue : this.tileCache.yellow;

        ctx.imageSmoothingEnabled = false;

        for (let y = 0; y < this.currentLevelData.altura; y++) {
            for (let x = 0; x < this.currentLevelData.largura; x++) {
                const charAtPos = mapGrid[y][x];
                const blocoInfo = this.currentLevelData.blocos.find(b => b.char === charAtPos);

                if (blocoInfo) {
                    const posX = x * this.renderTileSize;
                    const posY = y * this.renderTileSize;
                    let glifo = blocoInfo.glifo;
                    if (blocoInfo.frames) {
                        glifo = this.getAnimationFrame(blocoInfo, x, y);
                    }
                    const cachedSprite = currentCache[glifo];

                    if (cachedSprite) {
                        const lever = glifo === 'lever' &&
                            Array.isArray(this.currentLevelData.objetosInterativos) &&
                            this.currentLevelData.objetosInterativos.find(object =>
                                object.tipo === 'lever' &&
                                object.x === x &&
                                object.y === y &&
                                Array.isArray(object.dimensoes) &&
                                object.dimensoes.includes(isDreamWorld ? 'B' : 'A') &&
                                this.activatedLevers.has(object.uid)
                            );
                        if (lever) {
                            ctx.save();
                            ctx.translate(posX + this.renderTileSize, posY);
                            ctx.scale(-1, 1);
                            ctx.drawImage(cachedSprite, 0, 0, this.renderTileSize, this.renderTileSize);
                            ctx.restore();
                        } else {
                            ctx.drawImage(cachedSprite, posX, posY, this.renderTileSize, this.renderTileSize);
                        }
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