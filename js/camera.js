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
        const targetY = playerCentroY - this.height / 2;
        const maxY = worldHeight - this.height;

        this.y = Math.min(Math.max(0, targetY), maxY);

        //clamping geral pra camera não mostrar fora do mapa
        this.x = Math.min(Math.max(0, this.x), worldWidth - this.width);
        this.y = Math.min(Math.max(0, this.y), worldHeight - this.height);
    }
}
