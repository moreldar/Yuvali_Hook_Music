import { fetchSpeechAudioUrl } from "./api";
import { BackgroundBeat } from "./beat";
import type { Language, SongSection, VoiceSettings } from "./types";

export interface PlayerState {
  playingId: string | null;
  loadingId: string | null;
  error: string | null;
}

type Listener = (state: PlayerState) => void;

class SongPlayer {
  private state: PlayerState = { playingId: null, loadingId: null, error: null };
  private listeners = new Set<Listener>();
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private abortController: AbortController | null = null;
  private beat = new BackgroundBeat();
  private runId = 0;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private setState(next: Partial<PlayerState>): void {
    this.state = { ...this.state, ...next };
    for (const listener of this.listeners) listener(this.state);
  }

  private cleanupAudio(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = "";
      this.audio = null;
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  stop(): void {
    this.runId += 1;
    this.abortController?.abort();
    this.abortController = null;
    this.cleanupAudio();
    this.beat.stop();
    this.setState({ playingId: null, loadingId: null });
  }

  async play(
    id: string,
    sections: SongSection[],
    language: Language,
    bpm: number,
    settings: VoiceSettings
  ): Promise<void> {
    const wasPlayingThis = this.state.playingId === id || this.state.loadingId === id;
    this.stop();
    if (wasPlayingThis) return;

    const myRun = this.runId;
    const controller = new AbortController();
    this.abortController = controller;
    this.setState({ loadingId: id, playingId: null, error: null });

    if (settings.beatEnabled) this.beat.start(bpm);

    try {
      for (const section of sections) {
        if (this.runId !== myRun) return;
        const text = section.lines.join(". ");
        const url = await fetchSpeechAudioUrl({
          text,
          language,
          gender: settings.gender,
          style: settings.style,
          mode: settings.mode,
          rate: settings.rate,
          signal: controller.signal,
        });
        if (this.runId !== myRun) {
          URL.revokeObjectURL(url);
          return;
        }

        this.objectUrl = url;
        const audio = new Audio(url);
        this.audio = audio;
        this.setState({ loadingId: null, playingId: id });

        await new Promise<void>((resolve, reject) => {
          audio.onended = () => resolve();
          audio.onerror = () => reject(new Error("audio playback error"));
          audio.play().catch(reject);
        });

        if (this.objectUrl === url) {
          URL.revokeObjectURL(url);
          this.objectUrl = null;
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error("Playback failed:", err);
      if (this.runId === myRun) {
        this.setState({ error: "לא הצלחנו להשמיע את השיר. נסו שוב מאוחר יותר." });
      }
    } finally {
      if (this.runId === myRun) this.stop();
    }
  }
}

export const songPlayer = new SongPlayer();
