import { FaceLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const WebcamBlink = {
    faceLandmarker: null,
    video: null,
    isRunning: false,
    isReady: false,
    onBlinkCallback: null,

    //Calibração de detecção----------------
    BLINK_CLOSE_THRESHOLD: 0.48, // Limiar pra OLHO FECHADO
    BLINK_OPEN_THRESHOLD: 0.25,  // Limiar pra OLHO ABERTO
    MIN_BLINK_DURATION: 60,      // ms mínimos fechado (ignora mt rapida)
    MAX_BLINK_DURATION: 700,     // ms máximos fechado (ignora mt longa)

    isEyesClosed: false,
    closeStartTime: 0,
    lastVideoTime: -1,

    async init(onBlink) {
        this.onBlinkCallback = onBlink;

        if (this.isReady) return true;

        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
            );

            this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                    delegate: "GPU"
                },
                outputFaceBlendshapes: true,
                runningMode: "VIDEO",
                numFaces: 1,
                minFaceDetectionConfidence: 0.4,
                minFacePresenceConfidence: 0.4,
                minTrackingConfidence: 0.4
            });

            //Cria elemento de vídeo oculto para captura
            this.video = document.createElement("video");
            this.video.autoplay = true;
            this.video.playsInline = true;
            this.video.muted = true;

            this.isReady = true;
            console.log("[WebcamBlink] MediaPipe inicializado com sucesso.");
            return true;
        } catch (error) {
            console.error("[WebcamBlink] Erro ao carregar MediaPipe:", error);
            return false;
        }
    },

    //Liga a câmera e inicia a detecção
    async start() {
        if (this.isRunning) return;

        if (!this.isReady) {
            const ok = await this.init(this.onBlinkCallback);
            if (!ok) return;
        }

        try {
            //solucita resoluçõa HD pra nitidez
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: "user"
                },
                audio: false
            });

            this.video.srcObject = stream;
            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });

            this.isRunning = true;
            this.lastVideoTime = -1;
            this.detectLoop();
            console.log("[WebcamBlink] Câmera ativa.");
        } catch (error) {
            console.error("[WebcamBlink] Permissão de câmera negada ou indisponível:", error);
        }
    },

    //Desliga a câmera
    stop() {
        this.isRunning = false;
        this.isEyesClosed = false;

        if (this.video && this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
    },

    //Loop de detecção de piscada
    detectLoop() {
        if (!this.isRunning) return;

        if (this.video.readyState >= 2 && this.video.currentTime !== this.lastVideoTime) {
            this.lastVideoTime = this.video.currentTime;
            const now = performance.now();

            const results = this.faceLandmarker.detectForVideo(this.video, now);

            if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
                const categories = results.faceBlendshapes[0].categories;

                let blinkLeft = 0;
                let blinkRight = 0;

                for (let i = 0; i < categories.length; i++) {
                    if (categories[i].categoryName === "eyeBlinkLeft") {
                        blinkLeft = categories[i].score;
                    } else if (categories[i].categoryName === "eyeBlinkRight") {
                        blinkRight = categories[i].score;
                    }
                }

                //Média dos dois olhos (não de um)
                const avgBlink = (blinkLeft + blinkRight) / 2;

                this.processBlinkState(avgBlink, now);
            }
        }

        requestAnimationFrame(() => this.detectLoop());
    },

    processBlinkState(score, now) {
        if (!this.isEyesClosed && score >= this.BLINK_CLOSE_THRESHOLD) {
            this.isEyesClosed = true;
            this.closeStartTime = now;
        } else if (this.isEyesClosed && score <= this.BLINK_OPEN_THRESHOLD) {
            const duration = now - this.closeStartTime;
            this.isEyesClosed = false;

            //Só dispara quando o jogador reabre os olhos dentro da janela válida de uma piscada
            if (duration >= this.MIN_BLINK_DURATION && duration <= this.MAX_BLINK_DURATION) {
                if (typeof this.onBlinkCallback === "function") {
                    this.onBlinkCallback();
                }
            }
        }
    }
};

window.WebcamBlink = WebcamBlink;