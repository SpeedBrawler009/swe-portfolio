"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface SynthwaveTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
}

// Verified HTTP 200 + Access-Control-Allow-Origin: * retro synthwave MP3 streams
export const SYNTHWAVE_TRACKS: SynthwaveTrack[] = [
  {
    id: "construct",
    title: "Construct",
    artist: "Stilz",
    url: "https://archive.org/download/synthwave-artifacts-retro-wave-2020/VA%20%E2%80%93%20Synthwave%20Artifacts%20-%20Retro%20Wave%20(2020)/008.%20Stilz%20-%20Construct.mp3",
  },
  {
    id: "aurora",
    title: "Aurora",
    artist: "Cosmo Cocktail",
    url: "https://archive.org/download/synthwave-artifacts-retro-wave-2020/VA%20%E2%80%93%20Synthwave%20Artifacts%20-%20Retro%20Wave%20(2020)/006.%20Cosmo%20Cocktail%20-%20Aurora.mp3",
  },
  {
    id: "apollo",
    title: "Apollo",
    artist: "Neon Chambers",
    url: "https://archive.org/download/synthwave-artifacts-retro-wave-2020/VA%20%E2%80%93%20Synthwave%20Artifacts%20-%20Retro%20Wave%20(2020)/010.%20Neon%20Chambers%20-%20Apollo.mp3",
  },
  {
    id: "pink-beach",
    title: "Pink Beach Memories",
    artist: "Cassetter",
    url: "https://archive.org/download/synthwave-artifacts-retro-wave-2020/VA%20%E2%80%93%20Synthwave%20Artifacts%20-%20Retro%20Wave%20(2020)/014.%20Cassetter%20-%20Pink%20Beach%20Memories.mp3",
  },
  {
    id: "thriller-synth",
    title: "Thriller (Synthwave)",
    artist: "Scandroid",
    url: "https://archive.org/download/synthwave-artifacts-retro-wave-2020/VA%20%E2%80%93%20Synthwave%20Artifacts%20-%20Retro%20Wave%20(2020)/015.%20Scandroid%20-%20Thriller.mp3",
  },
  {
    id: "eighties-action",
    title: "Eighties Action",
    artist: "Kevin MacLeod",
    url: "https://upload.wikimedia.org/wikipedia/commons/0/04/Eighties_Action_%28ISRC_USUAN1100243%29.mp3",
  },
];

function buildShuffledIndices(avoidFirst?: number): number[] {
  const arr = SYNTHWAVE_TRACKS.map((_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst !== undefined && arr.length > 1 && arr[0] === avoidFirst) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

interface SynthwaveAudioContextValue {
  isPlaying: boolean;
  isLoading: boolean;
  currentTrack: SynthwaveTrack | null;
  toggleMusic: () => void;
  nextTrack: () => void;
  sampleBands: (out: Uint8Array) => boolean;
}

const SynthwaveAudioContext = createContext<SynthwaveAudioContextValue>({
  isPlaying: false,
  isLoading: false,
  currentTrack: null,
  toggleMusic: () => {},
  nextTrack: () => {},
  sampleBands: () => false,
});

export function useSynthwaveAudio() {
  return useContext(SynthwaveAudioContext);
}

export function SynthwaveAudioProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<SynthwaveTrack | null>(null);

  const isPlayingRef = useRef(false);
  const queueRef = useRef<number[]>([]);
  const queuePosRef = useRef(0);
  const currentIdxRef = useRef<number | undefined>(undefined);
  const failCountRef = useRef(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const onEndedHandlerRef = useRef<() => void>(() => {});
  const onErrorHandlerRef = useRef<() => void>(() => {});

  const ensureAudioGraph = useCallback(() => {
    if (typeof window === "undefined") return null;

    if (!audioElRef.current) {
      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audio.preload = "auto";
      audio.volume = 0.44;
      audio.addEventListener("ended", () => onEndedHandlerRef.current());
      audio.addEventListener("canplay", () => setIsLoading(false));
      audio.addEventListener("error", () => onErrorHandlerRef.current());
      audioElRef.current = audio;
    }

    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtor) {
        const ctx = new AudioCtor();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64; // 32 crisp frequency bins for 23 wavebars
        analyser.smoothingTimeConstant = 0.78;
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      }
    }

    if (
      audioElRef.current &&
      audioCtxRef.current &&
      analyserRef.current &&
      !sourceConnectedRef.current
    ) {
      try {
        const src = audioCtxRef.current.createMediaElementSource(
          audioElRef.current
        );
        src.connect(analyserRef.current);
        analyserRef.current.connect(audioCtxRef.current.destination);
        sourceConnectedRef.current = true;
      } catch {
        // Fallback: play natively if browser restricts media node connection
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }

    return audioElRef.current;
  }, []);

  const playNextInShuffle = useCallback(() => {
    const audio = ensureAudioGraph();
    if (!audio) return;

    if (
      queueRef.current.length === 0 ||
      queuePosRef.current >= queueRef.current.length
    ) {
      queueRef.current = buildShuffledIndices(currentIdxRef.current);
      queuePosRef.current = 0;
    }

    const idx = queueRef.current[queuePosRef.current];
    queuePosRef.current += 1;
    currentIdxRef.current = idx;

    const track = SYNTHWAVE_TRACKS[idx];
    setCurrentTrack(track);
    setIsLoading(true);

    audio.src = track.url;
    audio
      .play()
      .then(() => {
        failCountRef.current = 0;
        isPlayingRef.current = true;
        setIsPlaying(true);
        setIsLoading(false);
        window.dispatchEvent(
          new CustomEvent("ghost:music-state", {
            detail: { playing: true, title: `${track.title} — ${track.artist}` },
          })
        );
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [ensureAudioGraph]);

  const stopMusic = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setIsLoading(false);
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    window.dispatchEvent(
      new CustomEvent("ghost:music-state", { detail: { playing: false } })
    );
  }, []);

  const toggleMusic = useCallback(() => {
    if (isPlayingRef.current) {
      stopMusic();
      return;
    }

    const audio = ensureAudioGraph();
    if (!audio) return;

    // Resume existing track cleanly if paused mid-song, else start shuffled queue
    if (audio.src && currentIdxRef.current !== undefined && !audio.ended) {
      setIsLoading(true);
      audio
        .play()
        .then(() => {
          isPlayingRef.current = true;
          setIsPlaying(true);
          setIsLoading(false);
          const track = SYNTHWAVE_TRACKS[currentIdxRef.current ?? 0];
          window.dispatchEvent(
            new CustomEvent("ghost:music-state", {
              detail: { playing: true, title: `${track.title} — ${track.artist}` },
            })
          );
        })
        .catch(() => {
          playNextInShuffle();
        });
    } else {
      playNextInShuffle();
    }
  }, [ensureAudioGraph, playNextInShuffle, stopMusic]);

  const nextTrack = useCallback(() => {
    failCountRef.current = 0;
    playNextInShuffle();
  }, [playNextInShuffle]);

  useEffect(() => {
    onEndedHandlerRef.current = () => {
      if (!isPlayingRef.current) return;
      playNextInShuffle();
    };
    onErrorHandlerRef.current = () => {
      if (!isPlayingRef.current) {
        setIsLoading(false);
        return;
      }
      failCountRef.current += 1;
      if (failCountRef.current < SYNTHWAVE_TRACKS.length) {
        playNextInShuffle();
      } else {
        stopMusic();
      }
    };
  }, [playNextInShuffle, stopMusic]);

  useEffect(() => {
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = "";
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const sampleBands = useCallback((out: Uint8Array): boolean => {
    if (!isPlayingRef.current) return false;
    const analyser = analyserRef.current;
    if (analyser && sourceConnectedRef.current) {
      analyser.getByteFrequencyData(out as Uint8Array<ArrayBuffer>);
      // Verify live non-zero spectrum data; otherwise synthesize clean rhythmic pulse
      let sum = 0;
      for (let i = 0; i < out.length; i += 1) {
        sum += out[i];
      }
      if (sum > 0) return true;
    }

    // Fallback rhythmic synthwave pulse if audio element is mid-buffer or node blocked
    const t = performance.now() / 1000;
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.8)), 2);
    for (let i = 0; i < out.length; i += 1) {
      const wave =
        0.45 +
        0.55 * Math.sin(t * 5.2 + i * 0.45) * Math.cos(t * 2.1 - i * 0.2);
      out[i] = Math.min(255, Math.max(20, Math.round((beat * 150 + 50) * wave)));
    }
    return true;
  }, []);

  return (
    <SynthwaveAudioContext.Provider
      value={{
        isPlaying,
        isLoading,
        currentTrack,
        toggleMusic,
        nextTrack,
        sampleBands,
      }}
    >
      {children}
    </SynthwaveAudioContext.Provider>
  );
}
