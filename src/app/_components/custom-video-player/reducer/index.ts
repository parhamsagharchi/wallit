import { State, Action } from '@/types/components/custom-video-player';

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "TOGGLE_FULLSCREEN":
      return { ...state, isFullscreen: !state.isFullscreen };
    case "TOGGLE_PLAY":
      return { ...state, isPlaying: !state.isPlaying };
    case "SET_VOLUME":
      return { ...state, volume: action.volume };
    default:
      return state;
  }
};

