import { useEffect, useState } from "react";
import { songPlayer, type PlayerState } from "./player";

export function usePlayerState(): PlayerState {
  const [state, setState] = useState<PlayerState>({ playingId: null, loadingId: null, error: null });

  useEffect(() => songPlayer.subscribe(setState), []);

  return state;
}
