// Call notification sounds using Web Audio API
export class CallSoundManager {
    private audioContext: AudioContext | null = null;
    private ringtoneOscillator: OscillatorNode | null = null;
    private gainNode: GainNode | null = null;

    constructor() {
        if (typeof window !== 'undefined') {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
    }

    // Play outgoing call ringtone
    playOutgoingRingtone() {
        if (!this.audioContext) return;

        this.stopRingtone();

        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator1.type = 'sine';
        oscillator1.frequency.value = 480;
        oscillator2.type = 'sine';
        oscillator2.frequency.value = 620;

        gainNode.gain.value = 0.3;

        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator1.start();
        oscillator2.start();

        // Ring pattern: ring for 1 second, pause for 3 seconds
        this.ringtoneOscillator = oscillator1;
        this.gainNode = gainNode;

        const ringPattern = () => {
            if (!this.gainNode) return;

            this.gainNode.gain.value = 0.3;
            setTimeout(() => {
                if (this.gainNode) {
                    this.gainNode.gain.value = 0;
                }
            }, 1000);
        };

        ringPattern();
        const intervalId = setInterval(ringPattern, 4000);

        // Store interval for cleanup
        (this.ringtoneOscillator as any).intervalId = intervalId;
    }

    // Play incoming call ringtone
    playIncomingRingtone() {
        if (!this.audioContext) return;

        this.stopRingtone();

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = 440;
        gainNode.gain.value = 0.3;

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();

        this.ringtoneOscillator = oscillator;
        this.gainNode = gainNode;

        // Ring pattern for incoming call
        const ringPattern = () => {
            if (!this.gainNode) return;

            // Two short beeps
            this.gainNode.gain.value = 0.3;
            setTimeout(() => {
                if (this.gainNode) this.gainNode.gain.value = 0;
            }, 200);
            setTimeout(() => {
                if (this.gainNode) this.gainNode.gain.value = 0.3;
            }, 400);
            setTimeout(() => {
                if (this.gainNode) this.gainNode.gain.value = 0;
            }, 600);
        };

        ringPattern();
        const intervalId = setInterval(ringPattern, 2000);
        (this.ringtoneOscillator as any).intervalId = intervalId;
    }

    // Play call connected sound
    playConnectedSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.2;

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }

    // Play call ended sound
    playEndedSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = 400;
        gainNode.gain.value = 0.2;

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    // Stop ringtone
    stopRingtone() {
        if (this.ringtoneOscillator) {
            const intervalId = (this.ringtoneOscillator as any).intervalId;
            if (intervalId) {
                clearInterval(intervalId);
            }
            try {
                this.ringtoneOscillator.stop();
            } catch (e) {
                // Oscillator already stopped
            }
            this.ringtoneOscillator = null;
        }
        if (this.gainNode) {
            this.gainNode = null;
        }
    }
}

export const callSoundManager = new CallSoundManager();
