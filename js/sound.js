const SoundManager = {
    bgmVolume: 0.5,
    sfxVolume: 0.7,

    //Trilha Sonora (background)
    backMusic: null,     //Musica Base (yelloworld)
    backDrums: null,     //Bateria (dreamworld)

    //Dicionário de Efeitos Sonoros
    soundEffectList: {},

    init() {
        this.backMusic = new Audio('assets/sounds/bgm_base.mp3');
        this.backDrums = new Audio('assets/sounds/bgm_drums.mp3');

        this.backMusic.loop = true;
        this.backDrums.loop = true;

        this.backMusic.volume = this.bgmVolume;
        this.backDrums.volume = 0;

        const sfxFiles = {
            'gem_collect': 'assets/sounds/gem_collect.wav',
            'damage': 'assets/sounds/damage.mp3',
            'blink': 'assets/sounds/blink.wav',
            //pegar espada
            //atacar
            //parede quebrar
            //woosh avanço do Crusher
            //pisar na placa
            //morrer
        };

        for (const [key, path] of Object.entries(sfxFiles)) {
            const audio = new Audio(path);
            audio.volume = this.sfxVolume;
            this.soundEffectList[key] = audio;
        }
    },

    startBGM() {
        if (!this.backMusic || !this.backDrums) return;

        this.backMusic.currentTime = 0;
        this.backDrums.currentTime = 0;

        this.backMusic.play();
        this.backDrums.play();
    },

    //liga a bateria no dreamworld
    swapDimensionMusic(isDreamWorld) {
        if (!this.backDrums) return;
        this.backDrums.volume = isDreamWorld ? this.bgmVolume : 0;
    },

    //EFEITOS SONOROS ------------
    sfx(name) {
        const sound = this.soundEffectList[name];
        if (sound) {
            //cria outro elemento de audio pra permitir sons multiplos
            const clone = sound.cloneNode();
            clone.volume = sound.volume;
            clone.play();
        }
    }
};

SoundManager.init();