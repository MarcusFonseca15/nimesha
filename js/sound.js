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
            'damage': 'assets/sounds/damage.wav',
            'death': 'assets/sounds/death.wav',
            'enemy_death': 'assets/sounds/enemy_death.wav',
            'blink': 'assets/sounds/blink.wav',
            'sword_grab': 'assets/sounds/sword_grab.wav',
            'sword_miss': 'assets/sounds/sword_miss.wav',
            'sword_hit': {
                hit1: 'assets/sounds/sword_hit1.wav',
                hit2: 'assets/sounds/sword_hit2.wav',
                hit3: 'assets/sounds/sword_hit3.wav'
            },
            'charger_rush': 'assets/sounds/charger_rush.wav',
            'lever': 'assets/sounds/lever.wav',
            'wall_break': 'assets/sounds/wall_break.wav',
            'plate_press': 'assets/sounds/plate_press.wav',
            'plate_release': 'assets/sounds/plate_release.wav',
        };

        for (const [key, path] of Object.entries(sfxFiles)) {
            const paths = typeof path === 'string' ? [path] : Object.values(path);
            const sounds = paths.map(file => {
                const audio = new Audio(file);
                audio.volume = this.sfxVolume;
                return audio;
            });
            this.soundEffectList[key] = sounds.length === 1 ? sounds[0] : sounds;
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
        const sounds = this.soundEffectList[name];

        //aleatorizar escolha de som em array de multiplos
        const sound = Array.isArray(sounds)
            ? sounds[Math.floor(Math.random() * sounds.length)]
            : sounds;
        if (sound) {
            //cria outro elemento de audio pra permitir sons multiplos
            const clone = sound.cloneNode();
            clone.volume = sound.volume;
            clone.play();
        }
    }
};

SoundManager.init();