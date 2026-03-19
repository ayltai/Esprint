import { type RefObject, useEffect, useRef, useState, } from 'react';
import { Dimensions, View, } from 'react-native';
import { ActivityIndicator, IconButton, Portal, } from 'react-native-paper';
import { WebView, } from 'react-native-webview';

import { STEERING_DELTA_THRESHOLD, THROTTLE_DELAY, } from '../constants';
import { useSteering, useThrottle, } from '../hooks';
import { hexToRgb, rgbToHex, } from '../utils/colours';
import { ColourPicker, } from './ColourPicker';
import { Microphone, } from './Microphone';
import { Speaker, } from './Speaker';
import { SpeedControl, } from './SpeedControl';
import { SteeringWheel, } from './SteeringWheel';

const { height, width, } = Dimensions.get('window');

export const Cockpit = ({
    status,
    store,
    audioSampleQueue,
    videoUrl,
    execute,
    stream,
} : {
    status           : 'connected' | 'disconnected' | 'error',
    store            : Record<string, any>,
    audioSampleQueue : RefObject<Int16Array[]>,
    videoUrl         : string,
    execute          : ({
        type,
        payload,
    } : {
        type     : string,
        payload? : Record<string, any>,
    }) => void,
    stream           : (data : Uint8Array) => void,
}) => {
    const [ colour, setColour, ] = useState<{
        r : number,
        g : number,
        b : number,
    }>({
        r : 0,
        g : 0,
        b : 0,
    });

    const [ showColourPicker, setShowColourPicker, ] = useState<boolean>(false);
    const [ lightOn,          setLightOn,          ] = useState<boolean>(false);
    const [ speakerOn,        setSpeakerOn,        ] = useState<boolean>(false);
    const [ micOn,            setMicOn,            ] = useState<boolean>(false);
    const [ speed,            setSpeed,            ] = useState<number>(0);

    const steering = useSteering({});

    const lastSteerRef = useRef<number>(0);

    const webViewRef = useRef<WebView>(null);

    const sendColour = useThrottle((value : {
        r : number,
        g : number,
        b : number,
    }) => {
        if (status === 'connected') execute({
            type    : 'neo_pixel',
            payload : {
                r : value.r,
                g : value.g,
                b : value.b,
            },
        });
    }, THROTTLE_DELAY);

    const sendSpeed = useThrottle((value : number) => {
        if (status === 'connected') execute({
            type    : 'motor',
            payload : {
                speed    : value,
                steering : (steering * 100).toFixed(0),
            },
        });
    }, THROTTLE_DELAY);

    const sendSteering = useThrottle((value : number) => {
        if (status === 'connected') execute({
            type    : 'motor',
            payload : {
                speed,
                steering : (value * 100).toFixed(0),
            },
        });
    }, THROTTLE_DELAY);

    const sendLight = useThrottle((value : boolean) => {
        if (status === 'connected') execute({
            type    : 'light',
            payload : {
                front : value,
                rear  : value,
            },
        });
    }, THROTTLE_DELAY);

    const sendSpeaker = useThrottle((value : boolean) => {
        if (status === 'connected') execute({
            type    : 'speaker',
            payload : {
                active : value,
            },
        });
    }, THROTTLE_DELAY);

    const sendMic = useThrottle((value : boolean) => {
        if (status === 'connected') execute({
            type    : 'mic',
            payload : {
                active : value,
            },
        });
    }, THROTTLE_DELAY);

    const handleAudioSampled = (audioChunk : Uint8Array) => {
        if (status === 'connected') stream(audioChunk);
    };

    const handleColourSelected = (hexColour : string) => {
        setColour(hexToRgb(hexColour));

        handleColourPickerClose();
    };

    const handleColourPickerOpen = () => setShowColourPicker(true);

    const handleColourPickerClose = () => setShowColourPicker(false);

    const handleSpeedChange = (value : number) => {
        if (speed !== value) setSpeed(value);
    };

    const handleLightToggle = () => setLightOn(!lightOn);

    const handleSpeakerToggle = () => {
        setSpeakerOn(!speakerOn);

        if (!speakerOn && micOn) setMicOn(false);
    };

    const handleMicToggle = () => {
        setMicOn(!micOn);

        if (!micOn && speakerOn) setSpeakerOn(false);
    };

    const handleHttpError = () => webViewRef.current?.reload();

    const handleWebViewError = () => webViewRef.current?.reload()

    useEffect(() => {
        if (status === 'connected') store.update({
            neo_pixel : colour,
        });

        sendColour(colour);
    }, [ status, colour, ]);

    useEffect(() => {
        if (status === 'connected') store.update({
            speed,
        });

        sendSpeed(speed);
    }, [ status, speed, ]);

    useEffect(() => {
        if (status === 'connected') store.update({
            steering,
        });

        if (Math.abs(steering - lastSteerRef.current) > STEERING_DELTA_THRESHOLD) {
            sendSteering(steering);

            lastSteerRef.current = steering;
        }
    }, [ status, steering, ]);

    useEffect(() => {
        if (status === 'connected') store.update({
            light : lightOn,
        })

        sendLight(lightOn);
    }, [ lightOn, ]);

    useEffect(() => {
        if (status === 'connected') store.update({
            speaker : speakerOn,
        })

        sendMic(speakerOn);
    }, [ speakerOn, ]);

    useEffect(() => {
        if (status === 'connected') store.update({
            mic : micOn,
        })

        sendSpeaker(micOn);
    }, [ micOn, ]);

    return (
        <View style={{
            width         : '100%',
            display       : 'flex',
            flex          : 1,
            flexDirection : 'column',
        }}>
            <View style={{
                width  : '100%',
                height : width / (640 / 480),
            }}>
                <WebView
                    ref={webViewRef}
                    style={{
                        minWidth        : '100%',
                        height          : width / (640 / 480),
                        flex            : 1,
                        alignItems      : 'center',
                        justifyContent  : 'center',
                        backgroundColor : 'black',
                    }}
                    originWhitelist={[
                        '*',
                    ]}
                    scalesPageToFit
                    source={{
                        uri : videoUrl,
                    }}
                    renderLoading={() => <ActivityIndicator size='large' />}
                    onHttpError={handleHttpError}
                    onError={handleWebViewError} />
            </View>
            <View style={{
                width          : '100%',
                paddingTop     : 16,
                paddingBottom  : 16,
                display        : 'flex',
                flexDirection  : 'row',
                alignItems     : 'center',
                justifyContent : 'center',
            }}>
                <View style={{
                    width         : 96,
                    padding       : 16,
                    display       : 'flex',
                    flexDirection : 'column',
                    zIndex        : 1,
                }}>
                    <IconButton
                        style={{
                            marginBottom : 16,
                        }}
                        size={32}
                        mode={lightOn ? 'contained' : 'outlined'}
                        icon={lightOn ? 'lightbulb-on' : 'lightbulb-outline'}
                        onPress={handleLightToggle} />
                    <IconButton
                        style={{
                            marginTop : 16,
                        }}
                        size={32}
                        iconColor={colour.r === 0 && colour.g === 0 && colour.b === 0 ? undefined : rgbToHex(colour.r, colour.g, colour.b)}
                        mode={colour.r === 0 && colour.g === 0 && colour.b === 0 ? 'outlined' : 'contained'}
                        icon={colour.r === 0 && colour.g === 0 && colour.b === 0 ? 'palette-outline' : 'palette'}
                        onPress={handleColourPickerOpen} />
                </View>
                <View style={{
                    width          : width - 96 * 2,
                    height         : width - 96 * 2,
                    display        : 'flex',
                    alignItems     : 'center',
                    justifyContent : 'center',
                }}>
                    <SteeringWheel steering={steering} />
                </View>
                <View style={{
                    width         : 96,
                    padding       : 16,
                    display       : 'flex',
                    flexDirection : 'column',
                }}>
                    <IconButton
                        style={{
                            marginBottom : 16,
                        }}
                        size={32}
                        mode={micOn ? 'contained' : 'outlined'}
                        icon={micOn ? 'chat-processing' : 'chat-processing-outline'}
                        onPress={handleMicToggle} />
                    <IconButton
                        style={{
                            marginTop : 16,
                        }}
                        size={32}
                        mode={speakerOn ? 'contained' : 'outlined'}
                        icon={speakerOn ? 'volume-high' : 'volume-off'}
                        onPress={handleSpeakerToggle} />
                </View>
            </View>
            <View style={{
                width          : '100%',
                paddingTop     : 0,
                paddingBottom  : 80,
                flex           : 1,
                display        : 'flex',
                flexDirection  : 'column',
                alignItems     : 'center',
                justifyContent : 'center',
            }}>
                <SpeedControl
                    height={height - (width / (640 / 480)) - (width - 96 * 2 + 16 * 2) - 16 * 2 - 120}
                    value={speed}
                    onChange={handleSpeedChange} />
            </View>
            <Speaker
                open={speakerOn}
                audioSampleQueue={audioSampleQueue} />
            <Portal>
                <Microphone
                    open={micOn}
                    onClose={handleMicToggle}
                    onAudioSampled={handleAudioSampled} />
            </Portal>
            <Portal>
                <ColourPicker
                    open={showColourPicker}
                    selectedColour={rgbToHex(colour.r, colour.g, colour.b)}
                    onClose={handleColourPickerClose}
                    onColourSelected={handleColourSelected} />
            </Portal>
        </View>
    );
};
