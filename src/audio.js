const SOUND_EFFECTS = {
  footstep: [
    { frequency: 105, endFrequency: 65, duration: 0.07, volume: 0.045, type: "square" },
  ],
  hide: [
    { frequency: 360, endFrequency: 190, duration: 0.16, volume: 0.065, type: "sine" },
  ],
  alert: [
    { frequency: 640, duration: 0.09, volume: 0.055, type: "square" },
    { frequency: 820, duration: 0.1, volume: 0.05, type: "square", delay: 0.11 },
  ],
  caught: [
    { frequency: 320, endFrequency: 105, duration: 0.32, volume: 0.09, type: "sawtooth" },
  ],
  win: [
    { frequency: 440, duration: 0.15, volume: 0.07, type: "triangle" },
    { frequency: 554, duration: 0.15, volume: 0.07, type: "triangle", delay: 0.16 },
    { frequency: 659, duration: 0.26, volume: 0.075, type: "triangle", delay: 0.32 },
  ],
};

export function createAudio() {
  let audioContext;
  let muted = false;
  let nextFootstep = 0;

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        throw new Error("Web Audio is not supported by this browser.");
      }
      audioContext = new AudioContextConstructor();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => {
        console.error("Unable to resume Train Sneak audio.", error);
      });
    }
    return audioContext;
  }

  function play(effectName) {
    if (muted) return;
    const recipe = SOUND_EFFECTS[effectName];
    if (!recipe) throw new Error(`Unknown sound effect: ${effectName}`);

    const context = getAudioContext();
    const startTime = context.currentTime;
    for (const note of recipe) {
      const noteStart = startTime + (note.delay ?? 0);
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = note.type;
      oscillator.frequency.setValueAtTime(note.frequency, noteStart);
      if (note.endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(
          note.endFrequency,
          noteStart + note.duration,
        );
      }
      gain.gain.setValueAtTime(note.volume, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + note.duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + note.duration);
    }
  }

  return {
    play,
    updateFootsteps(isMoving, deltaTime) {
      if (!isMoving) {
        nextFootstep = 0;
        return;
      }
      nextFootstep -= deltaTime;
      if (nextFootstep <= 0) {
        play("footstep");
        nextFootstep = 0.34;
      }
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
