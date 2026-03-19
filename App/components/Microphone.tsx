import { useEffect, } from 'react';
import { AudioManager, AudioRecorder, } from 'react-native-audio-api';
import { Button, Dialog, Icon, MD3Colors, } from 'react-native-paper';

import { AUDIO_EMIT_INTERVAL_MS, AUDIO_SAMPLE_RATE, } from '../constants';
import { t } from '../i18n';
import { handleError, } from '../utils';

const audioRecorder = new AudioRecorder();
audioRecorder.onError(handleError);

export const Microphone = ({
    open = false,
    onClose,
    onAudioSampled,
} : {
    open?           : boolean,
    onClose?        : () => void,
    onAudioSampled? : (audioChunk : Uint8Array) => void,
}) => {
    useEffect(() => {
        if (open) {
            if (!audioRecorder.isRecording()) {
                AudioManager.setAudioSessionOptions({
                    iosCategory : 'record',
                    iosMode     : 'default',
                });

                audioRecorder.onAudioReady({
                    channelCount : 1,
                    sampleRate   : AUDIO_SAMPLE_RATE,
                    bufferLength : AUDIO_SAMPLE_RATE * AUDIO_EMIT_INTERVAL_MS / 1000,
                }, ({ buffer, }) => {
                    const data       = buffer.getChannelData(0);
                    const int16Data  = new Int16Array(data.length);

                    for (let i = 0; i < data.length; i++) {
                        let s = Math.max(-1, Math.min(1, data[i]));

                        int16Data[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                    }

                    onAudioSampled?.(new Uint8Array(int16Data.buffer));
                });

                AudioManager.setAudioSessionActivity(true).then(success => {
                    if (success) {
                        const result = audioRecorder.start();

                        if (result.status === 'error') console.warn(result.message);
                    } else {
                        console.warn('Failed to activate audio session');
                    }
                }).catch(handleError);
            }
        } else {
            if (audioRecorder.isRecording()) {
                audioRecorder.stop();

                AudioManager.setAudioSessionActivity(false).catch(handleError);            }
        }

        return () => {
            audioRecorder.clearOnAudioReady();
            audioRecorder.stop();

            AudioManager.setAudioSessionActivity(false).catch(handleError);
        };
    }, [ open, ]);

    return (
        <Dialog
            style={{
                width     : 268,
                height    : 324,
                alignSelf : 'center',
            }}
            dismissable={false}
            visible={open}>
            <Dialog.Content>
                <Icon
                    size={220}
                    color={MD3Colors.primary50}
                    source='microphone' />
            </Dialog.Content>
            <Dialog.Actions>
                <Button onPress={onClose}>{t('actions.cancel')}</Button>
            </Dialog.Actions>
        </Dialog>
    );
};
