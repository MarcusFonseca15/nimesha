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

//true se a imagem terminou de carregar sem erro
function imageLoaded(img) {
    return img.complete && img.naturalWidth > 0;
}

const UI = {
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

        //CONTROLE ATUAL (clicar em options alterna)
        ctx.fillStyle = '#1f0060';
        ctx.font = 'bold 14px sans-serif';
        const inputLabel = configInput === 'space' ? 'Espaço' : 'Piscar (Webcam)';
        ctx.fillText(`controle: ${inputLabel}`, 710, 440);

        return buttons;
    }
};
