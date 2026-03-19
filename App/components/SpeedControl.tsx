import { useRef, } from 'react';
import { Dimensions, Image, View, } from 'react-native';
import VerticalSlider, { type RNVSliderRef, } from 'rn-vertical-slider';

const WINDOWS_HEIGHT : number = Math.min(Dimensions.get('window').width, Dimensions.get('window').height);
const WINDOWS_RATIO  : number = 0.2;
const TRACKER_WIDTH  : number = 48;

const Tracker = () => (
    <Image
        style={{
            width        : WINDOWS_HEIGHT * WINDOWS_RATIO,
            height       : WINDOWS_HEIGHT * WINDOWS_RATIO,
            marginLeft   : -((WINDOWS_HEIGHT * WINDOWS_RATIO) / 2) + TRACKER_WIDTH / 2,
            marginBottom : -((WINDOWS_HEIGHT * WINDOWS_RATIO) / 2),
        }}
        resizeMethod='scale'
        resizeMode='center'
        source={require('../assets/tracker.png')} />
);

export const SpeedControl = ({
    width  = TRACKER_WIDTH,
    height,
    value,
    onChange,
} : {
    width?   : number,
    height   : number,
    value    : number,
    onChange : (value : number) => void,
}) => {
    const ref = useRef<RNVSliderRef>(null);

    const handleSpeedReset = () => {
        ref.current?.setValue(0);
    };

    const handleOnChange = (newValue : number) => {
        if (value !== newValue) onChange(newValue);
    };

    return (
        <View
            style={{
                flex           : 1,
                alignItems     : 'center',
                justifyContent : 'center',
            }}
            onTouchCancel={handleSpeedReset}
            onTouchEnd={handleSpeedReset}>
            <VerticalSlider
                showIndicator
                width={width}
                height={height}
                borderRadius={32}
                ref={ref}
                min={-100}
                max={100}
                value={value}
                minimumTrackTintColor='#37474f'
                maximumTrackTintColor='#1c313a'
                renderIndicator={Tracker}
                animationConfig={{
                    damping           : 40,
                    mass              : 5,
                    stiffness         : 120,
                    overshootClamping : false,
                }}
                onChange={handleOnChange}
                onComplete={handleSpeedReset} />
        </View>
    );
};
