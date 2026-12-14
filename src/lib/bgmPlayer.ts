// Lightweight singleton Web Audio + HTMLAudioElement controller for /audio/bgm.ogg.
// Survives route transitions and feeds live waveform samples to the ORBIT oscilloscope.

export interface BgmSnapshot {
    isPlaying: boolean;
    isMuted: boolean;
    volume: number;
    currentTime: number;
    duration: number;
    error: string | null;
}

type Listener = (snapshot: BgmSnapshot) => void;

const AUDIO_SRC = "/audio/bgm.ogg";
const ANALYSER_FFT_SIZE = 2048;

class BgmPlayer {
    private audio: HTMLAudioElement | null = null;
    private ctx: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private gainNode: GainNode | null = null;
    private sourceConnected = false;
    private listeners = new Set<Listener>();
    private state: BgmSnapshot = {
        isPlaying: false,
        isMuted: false,
        volume: 0.45,
        currentTime: 0,
        duration: 0,
        error: null,
    };

    private syncOutputGain() {
        if (this.gainNode && this.ctx) {
            const target = this.state.isMuted ? 0 : this.state.volume;
            try {
                this.gainNode.gain.setTargetAtTime(
                    target,
                    this.ctx.currentTime,
                    0.015,
                );
            } catch {
                this.gainNode.gain.value = target;
            }
            if (this.audio) {
                // Keep element un-attenuated so AnalyserNode receives full dynamic range
                this.audio.volume = 1;
                this.audio.muted = false;
            }
        } else if (this.audio) {
            this.audio.volume = this.state.volume;
            this.audio.muted = this.state.isMuted;
        }
    }

    private ensureAudio(): HTMLAudioElement {
        if (this.audio) return this.audio;
        const audio = new Audio(AUDIO_SRC);
        audio.loop = true;
        audio.preload = "metadata";
        audio.volume = this.state.volume;
        audio.crossOrigin = "anonymous";

        audio.addEventListener("loadedmetadata", () => {
            this.update({
                duration: Number.isFinite(audio.duration) ? audio.duration : 0,
            });
        });

        audio.addEventListener("timeupdate", () => {
            this.update({
                currentTime: audio.currentTime,
                duration: Number.isFinite(audio.duration) ? audio.duration : 0,
            });
        });

        audio.addEventListener("play", () => {
            if (this.ctx && this.ctx.state === "suspended") {
                void this.ctx.resume();
            }
            this.update({ isPlaying: true, error: null });
        });

        audio.addEventListener("pause", () => {
            this.update({ isPlaying: false });
        });

        audio.addEventListener("error", () => {
            this.update({
                isPlaying: false,
                error: "Audio unavailable",
            });
        });

        this.audio = audio;
        return audio;
    }

    private ensureAnalyser() {
        if (this.sourceConnected || typeof window === "undefined") return;
        const audio = this.ensureAudio();
        const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
                .webkitAudioContext;
        if (!AudioCtx) return;

        try {
            const ctx = this.ctx || new AudioCtx();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = ANALYSER_FFT_SIZE;
            analyser.smoothingTimeConstant = 0.78;
            analyser.minDecibels = -85;
            analyser.maxDecibels = -12;

            const gainNode = ctx.createGain();
            gainNode.gain.value = this.state.isMuted ? 0 : this.state.volume;

            const source = ctx.createMediaElementSource(audio);
            // Route source -> analyser -> gain -> destination so analyser always
            // sees full-scale audio independent of user playback volume.
            source.connect(analyser);
            analyser.connect(gainNode);
            gainNode.connect(ctx.destination);

            this.ctx = ctx;
            this.analyser = analyser;
            this.gainNode = gainNode;
            this.sourceConnected = true;
            this.syncOutputGain();
        } catch {
            // Fallback: audio still plays via HTMLAudioElement without analyser
        }
    }

    private update(patch: Partial<BgmSnapshot>) {
        this.state = { ...this.state, ...patch };
        this.listeners.forEach((cb) => cb(this.state));
    }

    public getSnapshot(): BgmSnapshot {
        return this.state;
    }

    public subscribe(cb: Listener): () => void {
        this.listeners.add(cb);
        cb(this.state);
        return () => {
            this.listeners.delete(cb);
        };
    }

    public async play(): Promise<boolean> {
        const audio = this.ensureAudio();
        this.ensureAnalyser();
        if (this.ctx && this.ctx.state !== "running") {
            try {
                await this.ctx.resume();
            } catch {
                // ignore
            }
        }
        try {
            await audio.play();
            if (this.ctx && this.ctx.state === "suspended") {
                void this.ctx.resume();
            }
            return true;
        } catch {
            this.update({ isPlaying: false });
            return false;
        }
    }

    public pause() {
        if (!this.audio) return;
        this.audio.pause();
    }

    public async toggle(): Promise<boolean> {
        if (this.state.isPlaying) {
            this.pause();
            return false;
        }
        return this.play();
    }

    public setMuted(muted: boolean) {
        this.ensureAudio();
        this.update({ isMuted: muted });
        this.syncOutputGain();
    }

    public toggleMute() {
        this.setMuted(!this.state.isMuted);
    }

    public setVolume(vol: number) {
        const clamped = Math.max(0, Math.min(1, vol));
        this.ensureAudio();
        const nextMuted = clamped > 0 ? false : this.state.isMuted;
        this.update({ volume: clamped, isMuted: nextMuted });
        this.syncOutputGain();
    }

    public getFftSize(): number {
        return this.analyser?.fftSize ?? ANALYSER_FFT_SIZE;
    }

    public getFrequencyBinCount(): number {
        return this.analyser?.frequencyBinCount ?? ANALYSER_FFT_SIZE / 2;
    }

    public getSampleRate(): number {
        return this.ctx?.sampleRate ?? 48000;
    }

    private isAnalyserActive(): boolean {
        if (!this.analyser || !this.state.isPlaying || this.state.isMuted) {
            return false;
        }
        if (this.ctx && this.ctx.state === "suspended") {
            void this.ctx.resume();
        }
        return true;
    }

    public getTimeDomainData(target: Uint8Array<ArrayBuffer>): boolean {
        if (!this.isAnalyserActive() || !this.analyser) {
            return false;
        }
        this.analyser.getByteTimeDomainData(target);
        return true;
    }

    public getFloatTimeDomainData(target: Float32Array<ArrayBuffer>): boolean {
        if (!this.isAnalyserActive() || !this.analyser) {
            return false;
        }
        this.analyser.getFloatTimeDomainData(target);
        return true;
    }

    public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
        if (!this.isAnalyserActive() || !this.analyser) {
            return false;
        }
        this.analyser.getByteFrequencyData(target);
        return true;
    }
}

export const bgmPlayer = new BgmPlayer();

export function formatAudioTime(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
