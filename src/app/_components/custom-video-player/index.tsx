"use client";

import { useEffect, useRef, useReducer, FC, useCallback, useMemo } from "react";
import { State } from "@/types/components/custom-video-player";
import { reducer } from "@/app/_components/custom-video-player/reducer";
import { convertTimeToSeconds } from "@/utils/convert-time-to-seconds";
import { formatTime } from "@/utils/format-time";

const initialState: State = {
  isFullscreen: false,
  isPlaying: true,
  volume: 0.5,
  currentTime: "00:00",
  comments: [],
  showCommentInput: false,
  commentInput: "",
};

const CustomVideoPlayer: FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const videoRef = useRef<HTMLVideoElement>(null);
  const currentTimeRef = useRef<string>("00:00");
  const containerRef = useRef<HTMLDivElement>(null);
  const videoTimelineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const volumeSliderRef = useRef<HTMLInputElement>(null);

  const updateTime = useCallback(() => {
    const video = videoRef.current;

    if (video) {
      const currentTime = formatTime(video.currentTime);
      dispatch({ type: "UPDATE_CURRENT_TIME", currentTime });
    }
  }, [formatTime]);

  useEffect(() => {
    const video = videoRef.current;
    video?.addEventListener("timeupdate", updateTime);

    return () => {
      video?.removeEventListener("timeupdate", updateTime);
    };
  }, [updateTime]);

  const handleFullScreenToggle = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current?.requestFullscreen();

    dispatch({ type: "TOGGLE_FULLSCREEN" });
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;

    if (video?.paused) video?.play();
    else video?.pause();

    dispatch({ type: "TOGGLE_PLAY", isPlaying: video?.paused ? true : false });
  }, [state?.isPlaying]);

  const handleTimelineMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      const video = videoRef.current;
      const timelineWidth = videoTimelineRef.current?.clientWidth;
      const offsetX = e.nativeEvent.offsetX;
      const percent = (offsetX / timelineWidth!) * (video?.duration || 0);
      const progressTime = videoTimelineRef.current?.querySelector("span");

      if (progressTime) {
        progressTime.style.left = `${offsetX}px`;
        progressTime.innerText = formatTime(percent);
      }
    },
    [formatTime]
  );

  const draggableProgressBar = useCallback(
    (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      const video = videoRef.current;
      const timelineWidth = videoTimelineRef.current?.clientWidth;

      progressBarRef.current!.style.width = `${e.nativeEvent.offsetX}px`;

      if (video !== null) {
        video.currentTime =
          ((e.nativeEvent.offsetX || 0) / timelineWidth!) *
          (video?.duration || 0);
      }
    },
    []
  );

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current;
      const volume = parseFloat(e.target.value);

      if (video !== null) video.volume = volume;

      dispatch({ type: "SET_VOLUME", volume });
    },
    [state?.volume]
  );

  const handleVolumeClick = useCallback(() => {
    const video = videoRef.current;
    let volumeValue;

    if (state.volume === 0) volumeValue = 0.5;
    else volumeValue = 0;

    if (video !== null) video.volume = volumeValue;

    dispatch({ type: "SET_VOLUME", volume: volumeValue });
  }, [state?.volume]);

  const currentTime = useMemo(() => currentTimeRef.current, [state]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch({ type: "UPDATE_COMMENT_INPUT", commentInput: e.target.value });
    },
    [state?.commentInput]
  );

  const handleShowComment = useCallback(() => {
    dispatch({
      type: "TOGGLE_COMMENT_INPUT",
      showCommentInput: !state.showCommentInput,
    });
  }, [state?.showCommentInput]);

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && state.commentInput.trim() !== "") {
        const video = videoRef.current;

        if (video) {
          const currentTime = formatTime(video.currentTime);

          dispatch({
            type: "ADD_COMMENT",
            currentTime,
            text: state?.commentInput,
          });

          dispatch({ type: "UPDATE_COMMENT_INPUT", commentInput: "" });
        }
      }
    },
    [formatTime, state]
  );

  const calculateIndicatorPosition = useCallback(
    (commentTime: string): string => {
      const commentSeconds = convertTimeToSeconds(commentTime);
      const videoDuration = videoRef.current?.duration || 0;
      const timelineWidth = videoTimelineRef.current?.clientWidth || 0;
      const pixelsPerSecond = timelineWidth / videoDuration;
      const indicatorPosition = commentSeconds * pixelsPerSecond;

      return `${indicatorPosition}px`;
    },
    []
  );

  return (
    <>
      <div className={"container show-controls"} ref={containerRef}>
        <div className="wrapper">
          {state.comments.map((comment) => (
            <div
              key={comment.time}
              className={`comment-post-it ${
                state.currentTime === comment.time
                  ? "block transition-opacity"
                  : "hidden"
              }`}
              style={{ right: calculateIndicatorPosition(comment.time) }}
            >
              <p>{comment.text}</p>
              <span>{comment.time}</span>
            </div>
          ))}

          <div
            className="video-timeline"
            ref={videoTimelineRef}
            onMouseMove={handleTimelineMouseMove}
            onClick={draggableProgressBar}
          >
            <div className="progress-area">
              <span>{currentTime}</span>
              <div className="progress-bar" ref={progressBarRef}></div>
            </div>
          </div>
          <ul className="video-controls">
            <li className="options left">
              <button className="volume" onClick={handleVolumeClick}>
                <span className="material-symbols-outlined">
                  {state.volume === 0 ? "volume_off" : "volume_up"}
                </span>
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="any"
                ref={volumeSliderRef}
                onChange={handleVolumeChange}
              />
              <div className="video-timer">
                <p className="current-time">
                  {videoRef?.current
                    ? formatTime(videoRef?.current?.currentTime!)
                    : "00:00"}
                </p>
                <p className="separator"> / </p>
                <p className="video-duration">
                  {videoRef?.current
                    ? formatTime(videoRef?.current?.duration!)
                    : "00:00"}
                </p>
              </div>
            </li>
            <li className="options center">
              <button className="play-pause" onClick={togglePlay}>
                <span className="material-symbols-outlined">
                  {state.isPlaying ? "play_arrow" : "pause"}
                </span>
              </button>
            </li>
            <li className="options right">
              <button className="fullscreen" onClick={handleShowComment}>
                <span className="material-symbols-outlined">
                  {state.showCommentInput ? "chat" : "comments_disabled"}
                </span>
              </button>
              <button className="fullscreen" onClick={handleFullScreenToggle}>
                <span className="material-symbols-outlined">fullscreen</span>
              </button>
            </li>
          </ul>
        </div>
        <video ref={videoRef}>
          <source src="demo-video.mp4" type="video/mp4" />
        </video>
      </div>
      {state?.showCommentInput && (
        <input
          className="comment-input"
          type="text"
          value={state.commentInput}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          placeholder="Add a comment ..."
        />
      )}
    </>
  );
};

export default CustomVideoPlayer;
