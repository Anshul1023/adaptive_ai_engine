import { useCallback, useEffect, useRef, useState } from "react";

function createNoiseBuffer(audioContext) {
  const buffer = audioContext.createBuffer(
    1,
    audioContext.sampleRate * 2,
    audioContext.sampleRate
  );
  const channel = buffer.getChannelData(0);
  let last = 0;

  for (let index = 0; index < channel.length; index += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    channel[index] = last * 0.45;
  }

  return buffer;
}

function createAmbientLayer(audioContext) {
  const now = audioContext.currentTime;
  const teardown = [];
  const masterGain = audioContext.createGain();
  const lowpass = audioContext.createBiquadFilter();
  const compressor = audioContext.createDynamicsCompressor();
  const noiseSource = audioContext.createBufferSource();
  const noiseFilter = audioContext.createBiquadFilter();
  const noiseGain = audioContext.createGain();

  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.028, now + 1.8);

  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(860, now);
  lowpass.Q.value = 0.45;

  compressor.threshold.value = -30;
  compressor.knee.value = 18;
  compressor.ratio.value = 2.5;
  compressor.attack.value = 0.04;
  compressor.release.value = 0.45;

  masterGain.connect(lowpass);
  lowpass.connect(compressor);
  compressor.connect(audioContext.destination);

  const createPad = ({
    detune = 0,
    frequency,
    gainValue,
    lfoDepth,
    lfoRate,
    type,
  }) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.detune.setValueAtTime(detune, now);

    gain.gain.setValueAtTime(gainValue, now);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(lfoRate, now);
    lfoGain.gain.setValueAtTime(lfoDepth, now);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start(now);
    lfo.start(now);

    teardown.push(() => {
      oscillator.stop();
      lfo.stop();
      oscillator.disconnect();
      lfo.disconnect();
      lfoGain.disconnect();
      gain.disconnect();
    });
  };

  createPad({
    type: "sine",
    frequency: 146.83,
    gainValue: 0.007,
    lfoRate: 0.03,
    lfoDepth: 0.0016,
  });

  createPad({
    type: "triangle",
    frequency: 220,
    gainValue: 0.005,
    detune: 3,
    lfoRate: 0.028,
    lfoDepth: 0.0013,
  });

  createPad({
    type: "sine",
    frequency: 293.66,
    gainValue: 0.0025,
    detune: -2,
    lfoRate: 0.042,
    lfoDepth: 0.001,
  });

  noiseSource.buffer = createNoiseBuffer(audioContext);
  noiseSource.loop = true;
  noiseFilter.type = "lowpass";
  noiseFilter.frequency.setValueAtTime(260, now);
  noiseFilter.Q.value = 0.12;
  noiseGain.gain.setValueAtTime(0.001, now);

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);
  noiseSource.start(now);

  return () => {
    const fadeTime = audioContext.currentTime;

    masterGain.gain.cancelScheduledValues(fadeTime);
    masterGain.gain.setValueAtTime(
      Math.max(masterGain.gain.value, 0.0001),
      fadeTime
    );
    masterGain.gain.exponentialRampToValueAtTime(0.0001, fadeTime + 1.1);

    window.setTimeout(() => {
      teardown.forEach((stop) => stop());
      noiseSource.stop();
      noiseSource.disconnect();
      noiseFilter.disconnect();
      noiseGain.disconnect();
      masterGain.disconnect();
      lowpass.disconnect();
      compressor.disconnect();
    }, 1200);
  };
}

export default function useCinematicNarration() {
  const audioContextRef = useRef(null);
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);
  const stopAmbientRef = useRef(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState("");

  const stopNarration = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (stopAmbientRef.current) {
      stopAmbientRef.current();
      stopAmbientRef.current = null;
    }

    setIsSpeaking(false);
  }, []);

  useEffect(() => stopNarration, [stopNarration]);

  const startNarration = useCallback(
    async (audioBlob, { languageLabel = "English", withAmbient = true } = {}) => {
      stopNarration();
      setStatus("");

      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);

      objectUrlRef.current = url;
      audioRef.current = audio;

      audio.onended = () => {
        if (stopAmbientRef.current) {
          stopAmbientRef.current();
          stopAmbientRef.current = null;
        }

        setIsSpeaking(false);
        setStatus("Narration finished.");
      };

      audio.onerror = () => {
        if (stopAmbientRef.current) {
          stopAmbientRef.current();
          stopAmbientRef.current = null;
        }

        setIsSpeaking(false);
        setStatus("Narration audio could not be played.");
      };

      try {
        if (withAmbient) {
          const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

          if (AudioContextClass) {
            if (!audioContextRef.current) {
              audioContextRef.current = new AudioContextClass();
            }

            await audioContextRef.current.resume();
            stopAmbientRef.current = createAmbientLayer(audioContextRef.current);
          }
        }

        await audio.play();
        setIsSpeaking(true);
        setStatus(
          `Playing narrated audio in ${languageLabel} with a multilingual storyteller voice.`
        );
      } catch {
        if (stopAmbientRef.current) {
          stopAmbientRef.current();
          stopAmbientRef.current = null;
        }

        setStatus("Narration playback was blocked by the browser.");
      }
    },
    [stopNarration]
  );

  return {
    describeVoice: () => "Edge neural narrator",
    isSpeaking,
    startNarration,
    status,
    stopNarration,
    supported: true,
  };
}
