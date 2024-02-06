export interface State {
    isFullscreen: boolean;
    isPlaying: boolean;
    volume: number;
}

export type Action =
    | { type: "TOGGLE_FULLSCREEN" }
    | { type: "TOGGLE_PLAY" }
    | { type: "SET_VOLUME"; volume: number };