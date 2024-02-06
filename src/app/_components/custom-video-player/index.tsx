"use client"

import { useEffect, useRef, useReducer, FC } from "react";
import { State } from '@/types/components/custom-video-player';
import { reducer } from '@/app/_components/custom-video-player/reducer';

const initialState: State = {
  isFullscreen: false,
  isPlaying: false,
  volume: 0.5,
};

const CustomVideoPlayer: FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const currentTimeRef = useRef<string>("00:00");
  const containerRef = useRef<HTMLDivElement>(null);
  const videoTimelineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const volumeSliderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const video = mainVideoRef.current;

    const updateTime = () => {
      if (video) {
        currentTimeRef.current = formatTime(video.currentTime);
      }
    };

    video?.addEventListener("timeupdate", updateTime);

    return () => {
      video?.removeEventListener("timeupdate", updateTime);
    };
  }, []);

  const formatTime = (time: number): string => {
    const seconds = Math.floor(time % 60).toString().padStart(2, "0");
    const minutes = Math.floor((time / 60) % 60).toString().padStart(2, "0");
    const hours = Math.floor(time / 3600).toString().padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const handleFullScreenToggle = () => {
    dispatch({ type: "TOGGLE_FULLSCREEN" });
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current?.requestFullscreen();
    }
  };

  const togglePlay = () => {
    const video = mainVideoRef.current;
    if (video?.paused) {
      video?.play();
    } else {
      video?.pause();
    }
    dispatch({ type: "TOGGLE_PLAY" });
  };

  const handleTimelineMouseMove = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    const mainVideo = mainVideoRef.current;
    const timelineWidth = videoTimelineRef.current?.clientWidth;
    const offsetX = e.nativeEvent.offsetX;
    const percent = (offsetX / timelineWidth!) * (mainVideo?.duration || 0);
    const progressTime = videoTimelineRef.current?.querySelector("span");
    if (progressTime) {
      progressTime.style.left = `${offsetX}px`;
      progressTime.innerText = formatTime(percent);
    }
  };

  const draggableProgressBar = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    const mainVideo = mainVideoRef?.current;
    const timelineWidth = videoTimelineRef.current?.clientWidth;
    progressBarRef.current!.style.width = `${e.nativeEvent.offsetX}px`;
    if (mainVideo !== null) {
      mainVideo.currentTime =
      ((e.nativeEvent.offsetX || 0) / timelineWidth!) *
      (mainVideo?.duration || 0);
    }

  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const mainVideo = mainVideoRef?.current;
    const volume = parseFloat(e.target.value);
    if (mainVideo !== null) mainVideo.volume = volume;
    dispatch({ type: "SET_VOLUME", volume });
  };

  return (
    <>
      <div className={"container show-controls"} ref={containerRef}>
        <div className="wrapper">
          <div
            className="video-timeline"
            ref={videoTimelineRef}
            onMouseMove={handleTimelineMouseMove}
            onClick={draggableProgressBar}
          >
            <div className="progress-area">
              <span>{currentTimeRef.current}</span>
              <div className="progress-bar" ref={progressBarRef}></div>
            </div>
          </div>
          <ul className="video-controls">
            <li className="options left">
              <button className="volume">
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
                <p className="current-time">{currentTimeRef.current}</p>
                <p className="separator"> / </p>
                <p className="video-duration">00:00</p>
              </div>
            </li>
            <li className="options center">
              <button className="play-pause" onClick={togglePlay}>
                <span className="material-symbols-outlined">
                  {state.isPlaying ? "pause" : "play_arrow"}
                </span>
              </button>
            </li>
            <li className="options right">
              <button className="fullscreen" onClick={handleFullScreenToggle}>
                <span className="material-symbols-outlined">fullscreen</span>
              </button>
            </li>
          </ul>
        </div>
        <video ref={mainVideoRef}>
          <source src="demo-video.mp4" type="video/mp4" />
        </video>
      </div>
    </>
  );
};

export default CustomVideoPlayer;
