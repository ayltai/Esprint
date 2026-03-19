import { type RefObject, useEffect, useRef, useState, } from 'react';
import { AudioBufferQueueSourceNode, AudioContext, AudioManager, } from 'react-native-audio-api';

import { AUDIO_SAMPLE_RATE, } from '../constants';

const GAIN : number = 2.5;

export const Speaker = ({
    open = false,
    audioSampleQueue,
} : {
    open?            : boolean,
    audioSampleQueue : RefObject<Int16Array[]>,
}) => {
    const [ isAudioStarted, setIsAudioStarted, ] = useState(false);

    const audioContextRef     = useRef<AudioContext | null>(null);
    const audioBufferQueueRef = useRef<AudioBufferQueueSourceNode | null>(null);
    const intervalRef         = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (open) {
            AudioManager.setAudioSessionOptions({
                iosCategory : 'playback',
                iosMode     : 'default',
            });

            if (!audioContextRef.current) {
                audioContextRef.current = new AudioContext({
                    sampleRate : AUDIO_SAMPLE_RATE,
                });

                audioBufferQueueRef.current = audioContextRef.current.createBufferQueueSource();

                audioBufferQueueRef.current.onEnded = event => {
                    if (event.isLast) setIsAudioStarted(false);
                };
            }

            audioBufferQueueRef.current?.connect(audioContextRef.current.destination);

            intervalRef.current = setInterval(() => {
                if (open && audioContextRef.current && audioBufferQueueRef.current) {
                    const input = audioSampleQueue.current.shift();
                    if (input) {
                        const output = new Float32Array(input.length);

                        for (let i = 0; i < input.length; i++) {
                            output[i] = input[i] * GAIN / 32768.0;
                            output[i] = Math.max(-1, Math.min(1, output[i]));
                        }

                        const audioBuffer = audioContextRef.current.createBuffer(1, input.length, AUDIO_SAMPLE_RATE);
                        audioBuffer.copyToChannel(output, 0);

                        audioBufferQueueRef.current.enqueueBuffer(audioBuffer);

                        if (!isAudioStarted) {
                            setIsAudioStarted(true);

                            audioBufferQueueRef.current.start(1);
                        }
                    }
                }
            }, 5);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);

            audioBufferQueueRef.current?.stop();
            audioBufferQueueRef.current?.disconnect();
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);

            audioBufferQueueRef.current?.stop();
            audioBufferQueueRef.current?.disconnect();

            audioContextRef.current?.close();

            audioContextRef.current     = null;
            audioBufferQueueRef.current = null;

            audioSampleQueue.current.splice(0);
        };
    }, [ open, ]);

    return null;
};
