export interface State {
    isFullscreen: boolean;
    isPlaying: boolean;
    volume: number;
    currentTime: string;
    comments: { time: string; text: string }[];
    showCommentInput: boolean;
    commentInput: string;
}

export type Action =
    | { type: "TOGGLE_FULLSCREEN" }
    | { type: "TOGGLE_PLAY"; isPlaying: boolean }
    | { type: "SET_VOLUME"; volume: number }
    | { type: "UPDATE_CURRENT_TIME"; currentTime: string }
    | { type: "ADD_COMMENT"; currentTime: string; text: string }
    | { type: "TOGGLE_COMMENT_INPUT"; showCommentInput: boolean }
    | { type: "UPDATE_COMMENT_INPUT"; commentInput: string };
