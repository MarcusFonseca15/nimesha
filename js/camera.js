class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.shakeTimer = 0;
        this.shakeStrength = 6;
    }

    update(player, worldWidth, worldHeight) {
        //centraliza a camera no player
        const playerCentroX = player.x + player.size / 2;
        const playerCentroY = player.y + player.size / 2;
        //seguir HORIZONTALMENTE
        this.x = playerCentroX - this.width / 2;
        //seguir VERTICALMENTE
        this.y = playerCentroY - this.height / 2;

        //clamping geral pra camera não mostrar fora do mapa
        const position = this.clampPosition(this.x, this.y, worldWidth, worldHeight);
        this.x = position.x;
        this.y = position.y;
    }

    getViewPosition(worldWidth, worldHeight, shakeX, shakeY) {
        return this.clampPosition(
            this.x - shakeX,
            this.y - shakeY,
            worldWidth,
            worldHeight
        );
    }

    clampPosition(x, y, worldWidth, worldHeight) {
        return {
            x: Math.min(Math.max(0, x), worldWidth - this.width),
            y: Math.min(Math.max(0, y), worldHeight - this.height)
        };
    }
}
