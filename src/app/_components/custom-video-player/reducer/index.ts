import { State, Action } from '@/types/components/custom-video-player';

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "TOGGLE_FULLSCREEN":
      return { ...state, isFullscreen: !state.isFullscreen };
    case "TOGGLE_PLAY":
      return { ...state, isPlaying: !state.isPlaying };
    case "SET_VOLUME":
      return { ...state, volume: action.volume };
    case "UPDATE_CURRENT_TIME":
      return { ...state, currentTime: action.currentTime };
    case "ADD_COMMENT":
      return {
        ...state,
        comments: [...state.comments, { time: action.currentTime, text: action.text }]
      };
    case "TOGGLE_COMMENT_INPUT":
      return { ...state, showCommentInput: !state.showCommentInput };
    case "UPDATE_COMMENT_INPUT":
      return { ...state, commentInput: action.value };
    default:
      return state;
  }
};
