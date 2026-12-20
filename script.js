
const VIDEO_ID = "90w2RegGf9w";
const VIDEO_DURATION = 30;

const music = document.getElementById("birthdayMusic");
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let youtubePlayer = null;
let videoTimer = null;
let videoStarted = false;
let videoFinished = false;
let microphoneStream = null;
let audioContext = null;
let analyser = null;
let microphoneActive = false;
let fireworks = [];

const scenes = document.querySelectorAll(".scene");

/* SCENE MANAGEMENT */

function showScene(sceneId) {
    scenes.forEach(scene => scene.classList.remove("active"));
    document.getElementById(sceneId).classList.add("active");
}

/* BACKGROUND MUSIC */

function startMusic() {
    music.volume = 0.35;

    music.play().catch(error => {
        console.log("Music playback error:", error);
    });
}

function pauseMusic() {
    music.pause();
}

function resumeMusic() {
    music.volume = 0.35;

    music.play().catch(error => {
        console.log("Music playback error:", error);
    });
}

/* START SURPRISE */

document.getElementById("startButton").addEventListener("click", () => {
    startMusic();
    startFireworks();
    showScene("countdown");
    startCountdown();
});

/* COUNTDOWN */

function startCountdown() {
    const number = document.getElementById("countNumber");
    let count = 3;

    number.textContent = count;

    const countdownInterval = setInterval(() => {
        count--;

        if (count > 0) {
            number.textContent = count;
        } else {
            clearInterval(countdownInterval);

            number.classList.add("hidden");

            document.getElementById("birthdayTitle")
                .classList.remove("hidden");

            document.getElementById("celebrationText")
                .classList.remove("hidden");

            document.getElementById("cakeButton")
                .classList.remove("hidden");

            burstFireworks();
        }
    }, 1000);
}

/* GO TO CAKE */

document.getElementById("cakeButton").addEventListener("click", () => {
    showScene("cakeScene");
    createCandles();
});

/* CREATE TEN CANDLES */

function createCandles() {
    const container = document.getElementById("candles");

    container.innerHTML = "";

    for (let i = 0; i < 10; i++) {
        const candle = document.createElement("div");
        candle.className = "candle";

        const flame = document.createElement("div");
        flame.className = "flame";

        candle.appendChild(flame);
        container.appendChild(candle);
    }

    document.getElementById("candleMessage").textContent =
        "Make a wish and blow out the candles! 🕯️";
}

/* MANUAL CANDLE BLOWING */

document.getElementById("manualButton").addEventListener("click", () => {
    blowCandles();
});

/* EXTINGUISH CANDLES RANDOMLY */

function blowCandles() {
    const flames = Array.from(document.querySelectorAll(".flame"))
        .filter(flame => !flame.classList.contains("out"));

    if (flames.length === 0) return;

    let delay = 0;

    flames.sort(() => Math.random() - 0.5).forEach(flame => {
        delay += Math.random() * 350 + 100;

        setTimeout(() => {
            flame.classList.add("out");

            const remaining = document.querySelectorAll(
                ".flame:not(.out)"
            ).length;

            if (remaining === 0) {
                document.getElementById("candleMessage").textContent =
                    "Your wish is on its way! Happy Birthday! 🎉";

                setTimeout(showBirthdayVideo, 1800);
            }
        }, delay);
    });
}

/* MICROPHONE CANDLE BLOWING */

document.getElementById("micButton").addEventListener("click", async () => {
    try {
        if (microphoneActive) return;

        microphoneStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();

        const source = audioContext.createMediaStreamSource(
            microphoneStream
        );

        source.connect(analyser);

        analyser.fftSize = 256;

        const data = new Uint8Array(analyser.frequencyBinCount);

        microphoneActive = true;

        document.getElementById("candleMessage").textContent =
            "Blow into your microphone! 💨";

        function listenForBlow() {
            if (!microphoneActive) return;

            analyser.getByteFrequencyData(data);

            const average =
                data.reduce((sum, value) => sum + value, 0) / data.length;

            if (average > 45) {
                stopMicrophone();
                blowCandles();
                return;
            }

            requestAnimationFrame(listenForBlow);
        }

        listenForBlow();

    } catch (error) {
        alert(
            "Microphone access was not available. Please use the manual button."
        );

        stopMicrophone();
    }
});

function stopMicrophone() {
    microphoneActive = false;

    if (microphoneStream) {
        microphoneStream.getTracks().forEach(track => track.stop());
        microphoneStream = null;
    }

    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
}

/* YOUTUBE VIDEO */

function onYouTubeIframeAPIReady() {
    console.log("YouTube API ready");
}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

function showBirthdayVideo() {
    if (videoStarted) return;

    videoStarted = true;

    stopMicrophone();

    /* Pause background music during video */
    pauseMusic();

    showScene("videoScene");

    if (window.YT && window.YT.Player) {
        createBirthdayPlayer();
    } else {
        document.getElementById("birthdayVideo").innerHTML =
            '<p style="padding:20px;color:white">Loading birthday video...</p>';

        const checkAPI = setInterval(() => {
            if (window.YT && window.YT.Player) {
                clearInterval(checkAPI);
                createBirthdayPlayer();
            }
        }, 300);

        setTimeout(() => clearInterval(checkAPI), 15000);
    }
}

function createBirthdayPlayer() {
    if (youtubePlayer) return;

    youtubePlayer = new YT.Player("birthdayVideo", {
        videoId: VIDEO_ID,

        playerVars: {
            autoplay: 1,
            controls: 1,
            rel: 0,
            playsinline: 1,
            start: 0
        },

        events: {
            onReady: function(event) {
                event.target.seekTo(0, true);
                event.target.playVideo();

                clearTimeout(videoTimer);

                videoTimer = setTimeout(() => {
                    finishBirthdayVideo();
                }, VIDEO_DURATION * 1000);
            },

            onStateChange: function(event) {
                if (event.data === YT.PlayerState.ENDED) {
                    finishBirthdayVideo();
                }
            },

            onError: function() {
                document.getElementById("birthdayVideo").innerHTML =
                    '<p style="color:white;padding:20px">The video could not be loaded. Please check your internet connection.</p>';
            }
        }
    });
}

/* FINISH VIDEO AND RESUME MUSIC */

function finishBirthdayVideo() {
    if (videoFinished) return;

    videoFinished = true;

    clearTimeout(videoTimer);

    if (youtubePlayer) {
        youtubePlayer.stopVideo();
    }

    /* Resume background music */
    resumeMusic();

    showScene("noteScene");
}

/* OPEN BIRTHDAY WISHES */

document.getElementById("noteButton").addEventListener("click", () => {
    finishBirthdayVideo();
});

/* FIREWORKS CANVAS */

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

function createFirework() {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.55;

    const colors = [
        "#ffd166",
        "#ff6b6b",
        "#7bdff2",
        "#cdb4db",
        "#ffffff"
    ];

    for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;

        fireworks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 100,
            color: colors[
                Math.floor(Math.random() * colors.length)
            ]
        });
    }
}

function drawFireworks() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fireworks.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.025;
        particle.life--;

        ctx.globalAlpha = Math.max(0, particle.life / 100);
        ctx.fillStyle = particle.color;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (particle.life <= 0) {
            fireworks.splice(index, 1);
        }
    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(drawFireworks);
}

function startFireworks() {
    if (window.fireworksStarted) return;

    window.fireworksStarted = true;

    drawFireworks();

    setInterval(() => {
        if (
            document.getElementById("welcome").classList.contains("active") ||
            document.getElementById("countdown").classList.contains("active")
        ) {
            createFirework();
        }
    }, 700);
}

function burstFireworks() {
    for (let i = 0; i < 5; i++) {
        setTimeout(createFirework, i * 300);
    }
}