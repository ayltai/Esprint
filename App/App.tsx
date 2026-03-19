import { useDevice, } from 'espine-react';
import { useKeepAwake, } from 'expo-keep-awake';
import { StatusBar, } from 'expo-status-bar';
import { useEffect, } from 'react';
import { BackHandler, ImageBackground, View, } from 'react-native';
import { GestureHandlerRootView, } from 'react-native-gesture-handler';
import { MD3DarkTheme, PaperProvider, Snackbar, } from 'react-native-paper';
import { configureReanimatedLogger, ReanimatedLogLevel, } from 'react-native-reanimated';

import { AudioRecordingGuard, Cockpit, DeviceMotionAvailabilityGuard, StatusDialog, } from './components';
import { VIDEO_URL, WS_URL, } from './constants';
import { t } from './i18n';
import { useRef } from 'react';

configureReanimatedLogger({
    level  : ReanimatedLogLevel.warn,
    strict : false,
});

export const App = () => {
    useKeepAwake();

    const audioSampleQueueRef = useRef<Int16Array[]>([]);

    const { status, store, execute, stream, } = useDevice(WS_URL, {
        neo_pixel : {
            r : 0,
            g : 0,
            b : 0,
        },
        speed     : 0,
        steering  : 0,
        light     : {
            front : false,
            rear  : false,
        },
        speaker   : false,
        mic       : false,
    }, data => {
        audioSampleQueueRef.current = [
            ...audioSampleQueueRef.current,
            data,
        ];
    });

    const handleExit = () => BackHandler.exitApp();

    useEffect(() => {
        if (status === 'error') console.error('WebSocket error occurred');
    }, [ status, ]);

    return (
        <GestureHandlerRootView>
            <PaperProvider theme={{
                ...MD3DarkTheme,
                colors : {
                    ...MD3DarkTheme.colors,
                    primary            : '#fbc02d',
                    secondaryContainer : '#fbc02d',
                    background         : '#212121',
                },
            }}>
                <ImageBackground
                    style={{
                        flex : 1,
                    }}
                    resizeMethod='scale'
                    resizeMode='cover'
                    source={require('./assets/background.png')}>
                    <View style={{
                        left            : 0,
                        right           : 0,
                        top             : 0,
                        bottom          : 0,
                        position        : 'absolute',
                        flex            : 1,
                        backgroundColor : 'rgba(0, 0, 0, 0.35)',
                    }} />
                    <AudioRecordingGuard fallback={({ isPermissionGranted, }) => (
                        <Snackbar
                            visible={!isPermissionGranted}
                            duration={Snackbar.DURATION_LONG}
                            onDismiss={handleExit}>
                            {t('errors.microphone.permission_denied')}
                        </Snackbar>
                    )}>
                        <DeviceMotionAvailabilityGuard fallback={({ isReady, isAvailable, isPermissionGranted, }) => (
                            <Snackbar
                                visible={!isAvailable || !isPermissionGranted}
                                duration={Snackbar.DURATION_LONG}
                                onDismiss={handleExit}>
                                {t(!isReady ? 'labels.status.checking_compatibility' : !isAvailable ? 'errors.motion.unavailable' : 'errors.motion.permission_denied')}
                            </Snackbar>
                        )}>
                            <StatusBar style='light' />
                            <View style={{
                                height          : 48,
                                backgroundColor : 'black',
                            }} />
                            <Cockpit
                                status={status}
                                store={store}
                                audioSampleQueue={audioSampleQueueRef}
                                videoUrl={VIDEO_URL}
                                execute={execute}
                                stream={stream} />
                        </DeviceMotionAvailabilityGuard>
                    </AudioRecordingGuard>
                </ImageBackground>
                <StatusDialog status={status} />
            </PaperProvider>
        </GestureHandlerRootView>
    );
};
