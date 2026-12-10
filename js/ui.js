//IMAGENS DO MENU
const menuBackground = new Image();
menuBackground.src = 'assets/ui/menu_bg.png';

const playImage = new Image();
playImage.src = 'assets/ui/btn_play.png';

const playHoverImage = new Image();
playHoverImage.src = 'assets/ui/btn_play_hover.png';

const optionsImage = new Image();
optionsImage.src = 'assets/ui/btn_options.png';

const optionsHoverImage = new Image();
optionsHoverImage.src = 'assets/ui/btn_options_hover.png';

//tecla E
const keyEImage = new Image();
keyEImage.src = 'assets/ui/key_e.png';

const crystalImage = new Image();
crystalImage.src = 'assets/tiles/gemCount.png';

//piscada da troca de dimensão: 14 frames de 160x160 lado a lado, branco no transparente
const blinkImage = new Image();
blinkImage.src = 'assets/ui/blink.png';
const BLINK_FRAME_SIZE = 160;
const BLINK_FRAME_COUNT = 14;
const BLINK_FRAME_TIME = 0.06; //a piscada toda dura 14 x 0.04 = 0.56s

//true se a imagem terminou de carregar sem erro
function imageLoaded(img) {
    return img.complete && img.naturalWidth > 0;
}

const UI = {
    drawHealth(ctx, player) {
        const heartCount = player.maxHp;
        const currentHp = Math.max(0, Math.min(player.hp, heartCount));
        const heartWidth = 20;
        const heartHeight = 18;
        const heartGap = 8;
        const startX = 16;
        const startY = 18;

        ctx.save();
        ctx.lineWidth = 2;

        for (let i = 0; i < heartCount; i++) {
            const x = startX + i * (heartWidth + heartGap);
            const y = startY;

            ctx.beginPath();
            ctx.moveTo(x + heartWidth / 2, y + heartHeight);
            ctx.bezierCurveTo(
                x + heartWidth * 0.4, y + heartHeight * 0.8,
                x, y + heartHeight * 0.55,
                x, y + heartHeight * 0.3
            );
            ctx.bezierCurveTo(
                x, y - heartHeight * 0.1,
                x + heartWidth * 0.4, y - heartHeight * 0.1,
                x + heartWidth / 2, y + heartHeight * 0.2
            );
            ctx.bezierCurveTo(
                x + heartWidth * 0.6, y - heartHeight * 0.1,
                x + heartWidth, y - heartHeight * 0.1,
                x + heartWidth, y + heartHeight * 0.3
            );
            ctx.bezierCurveTo(
                x + heartWidth, y + heartHeight * 0.55,
                x + heartWidth * 0.6, y + heartHeight * 0.8,
                x + heartWidth / 2, y + heartHeight
            );

            if (i < currentHp) {
                ctx.fillStyle = '#e74c3c';
                ctx.fill();
            }

            ctx.strokeStyle = i < currentHp ? '#ffffff' : 'rgba(255, 255, 255, 0.65)';
            ctx.stroke();
        }

        ctx.restore();
    },

    drawCrystalCounter(ctx, count, canvasWidth) {
        const iconSize = 28;
        const margin = 16;
        const gap = 8;
        const text = String(count);
        const centerY = 26;

        ctx.save();
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        const textWidth = ctx.measureText(text).width;
        const textX = canvasWidth - margin;
        const iconX = textX - textWidth - gap - iconSize;
        const iconY = centerY - iconSize / 2;

        ctx.imageSmoothingEnabled = false;
        if (imageLoaded(crystalImage)) {
            ctx.drawImage(crystalImage, iconX, iconY, iconSize, iconSize);
        } else {
            ctx.beginPath();
            ctx.moveTo(iconX + iconSize / 2, iconY);
            ctx.lineTo(iconX + iconSize, centerY);
            ctx.lineTo(iconX + iconSize / 2, iconY + iconSize);
            ctx.lineTo(iconX, centerY);
            ctx.closePath();
            ctx.fillStyle = '#36bfff';
            ctx.fill();
        }

        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.strokeText(text, textX, centerY);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, textX, centerY);
        ctx.restore();
    },

    //TECLA E em cima do player
    drawInteractHint(ctx, x, y) {
        if (imageLoaded(keyEImage)) {
            const size = 48; //16px x3 igual os tiles
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(keyEImage, x - size / 2, y - size / 2 - 10, size, size);
            return;
        }

        //se a imagem nao carregar mostra texto
        const text = 'Press E';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const width = ctx.measureText(text).width + 16;

        ctx.fillStyle = '#1f0060';
        ctx.fillRect(x - width / 2, y - 12, width, 24);
        ctx.fillStyle = '#ffffec';
        ctx.fillText(text, x, y);
    },

    drawProximityMessage(ctx, t1, t2, x, y) {
        ctx.save();
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const paddingX = 8;
        const lineHeight = 16;
        const width = Math.max(ctx.measureText(t1).width, ctx.measureText(t2).width) + paddingX * 2;
        const height = lineHeight * 2 + 8;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(t1, x, y - lineHeight / 2);
        ctx.fillText(t2, x, y + lineHeight / 2);
        ctx.restore();
    },

    //PISCADA animacao fodona
    drawBlink(ctx, canvasWidth, canvasHeight, frame) {
        if (!imageLoaded(blinkImage)) return;

        const size = BLINK_FRAME_SIZE * 3; //escala inteira pra nao borrar o pixel
        ctx.save();
        ctx.globalAlpha = 1.0;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            blinkImage,
            frame * BLINK_FRAME_SIZE, 0, BLINK_FRAME_SIZE, BLINK_FRAME_SIZE,
            (canvasWidth - size) / 2, (canvasHeight - size) / 2, size, size
        );
        ctx.restore();
    },

    //TELA DE MORTE, o texto vai aparecendo junto com o preto
    drawDeathScreen(ctx, canvasWidth, canvasHeight, alpha) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.globalAlpha = alpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffec';
        ctx.font = 'bold 40px sans-serif';
        ctx.fillText('VOCÊ MORREU', canvasWidth / 2, canvasHeight / 2 - 20);
        ctx.font = '16px sans-serif';
        ctx.fillText('clique ou aperte R pra recomeçar', canvasWidth / 2, canvasHeight / 2 + 30);
        ctx.restore();
    },

    //TELA DE VITORIA, recomeça do inicio
    drawVictoryScreen(ctx, canvasWidth, canvasHeight) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffec';
        ctx.font = 'bold 40px sans-serif';
        ctx.fillText('VOCÊ VENCEU', canvasWidth / 2, canvasHeight / 2 - 20);
        ctx.font = '16px sans-serif';
        ctx.fillText('clique ou aperte R para jogar novamente', canvasWidth / 2, canvasHeight / 2 + 30);
        ctx.restore();
    },

    isButtonClicked(mouse, btn) {
        if (!btn) {
            return false;
        }

        return (
            mouse.x >= btn.x &&
            mouse.x <= btn.x + btn.width &&
            mouse.y >= btn.y &&
            mouse.y <= btn.y + btn.height
        );
    },

    handleMenuClick(mouse, buttons, actions) {
        if (this.isButtonClicked(mouse, buttons.input)) {
            actions.onToggleInput();
            return true;
        }

        if (this.isButtonClicked(mouse, buttons.start)) {
            actions.onStart();
            return true;
        }

        return false;
    },

    // -------------------------------------------------------------------------
    //MENU

    //desenha a imagem do botão e se ela não carregaa desenha um retângulo com texto
    drawButton(ctx, btn, img, label) {
        if (imageLoaded(img)) {
            ctx.drawImage(img, btn.x, btn.y, btn.width, btn.height);
        } else {
            ctx.fillStyle = '#4c2ae3';
            ctx.fillRect(btn.x, btn.y, btn.width, btn.height);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText(label, btn.x + btn.width / 2, btn.y + btn.height / 2);
        }
    },

    drawMenu(ctx, canvasWidth, canvasHeight, configInput, mouse) {
        //fundo
        if (imageLoaded(menuBackground)) {
            ctx.imageSmoothingEnabled = false; //pixel art sem borrar
            ctx.drawImage(menuBackground, 0, 0, canvasWidth, canvasHeight);
            ctx.imageSmoothingEnabled = true;
        } else {
            ctx.fillStyle = '#1f0060';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }

        //AREA DOS BOTÕES (posição em px no canvas de 900x700)
        const buttons = {
            start: { x: 637, y: 250, width: 147, height: 82 },
            input: { x: 574, y: 345, width: 273, height: 81 }
        };

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        //HOVER: mouse em cima do botão troca pela imagem laranja
        const hoverStart = this.isButtonClicked(mouse, buttons.start);
        const hoverInput = this.isButtonClicked(mouse, buttons.input);

        //DESENHA PLAY
        if (hoverStart) {
            this.drawButton(ctx, buttons.start, playHoverImage, 'play');
        } else {
            this.drawButton(ctx, buttons.start, playImage, 'play');
        }

        //DESENHA OPTIONS
        if (hoverInput) {
            this.drawButton(ctx, buttons.input, optionsHoverImage, 'options');
        } else {
            this.drawButton(ctx, buttons.input, optionsImage, 'options');
        }

        //CURSOR de mãozinha em cima dos botões
        if (hoverStart || hoverInput) {
            ctx.canvas.style.cursor = 'pointer';
        } else {
            ctx.canvas.style.cursor = 'default';
        }

        //LABEL do input atual
        ctx.fillStyle = '#1f0060';
        ctx.font = 'bold 14px sans-serif';
        const inputLabel = configInput === 'space' ? 'Espaço' : 'Piscar (Webcam)';
        ctx.fillText(`controle: ${inputLabel}`, 710, 440);

        return buttons;
    }
};
