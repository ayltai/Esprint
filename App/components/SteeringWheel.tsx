import { StyleSheet, } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, interpolate, withSpring, } from 'react-native-reanimated';

const styles = StyleSheet.create({
    steeringWheel : {
        flex       : 1,
        resizeMode : 'contain',
    },
});

export const SteeringWheel = ({
    steering,
} : {
    steering : number,
}) => {
    const rotation = useDerivedValue(() => withSpring(steering, {
        damping           : 40,
        mass              : 5,
        stiffness         : 120,
        overshootClamping : false,
    }));

    const animatedStyle = useAnimatedStyle(() => {
        const rotate = interpolate(rotation.value, [
            -1, 1,
        ], [
            -45, 45,
        ]);

        return {
            transform : [
                {
                    rotate : `${rotate}deg`,
                },
            ],
        };
    });

    return (
        <Animated.Image
            style={[
                styles.steeringWheel,
                animatedStyle,
            ]}
            source={require('../assets/wheel.png')} />
    );
};
