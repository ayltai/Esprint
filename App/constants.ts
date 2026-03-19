export const WS_URL = process.env.EXPO_PUBLIC_WS_URL ?? 'ws://192.168.4.1:80';

export const MOTION_SENOR_UPDATE_INTERVAL : number = 30;
export const REQUIRED_CONSISTENT_SAMPLES  : number = 15;

export const THROTTLE_DELAY : number = 50;

export const STEERING_UPDATE_INTERVAL  : number = 30;
export const STEERING_SMOOTHING_FACTOR : number = 0.15;
export const STEERING_DRIFT_RATE       : number = 0.002;
export const STEERING_MAX_TILT         : number = Math.PI / 8 + Math.PI / 16;
export const STEERING_DEAD_ZONE        : number = 0.10;
export const STEERING_DELTA_THRESHOLD  : number = 0.05;

export const AUDIO_SAMPLE_RATE        : number = 16000;
export const AUDIO_EMIT_INTERVAL_MS   : number = 100;

export const VIDEO_RESOLUTION : string = '640x480';
export const VIDEO_FRAME_RATE : number = 5;
export const VIDEO_QUALITY    : number = 15;
export const VIDEO_URL        : string = `${process.env.EXPO_PUBLIC_VIDEO_URL ?? 'http://192.168.4.2:80'}/video/${VIDEO_RESOLUTION}?frame_rate=${VIDEO_FRAME_RATE}&quality=${VIDEO_QUALITY}`;
