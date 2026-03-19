import { Dimensions, Image, View, } from 'react-native';
import { Text, } from 'react-native-paper';

import { t, } from '../i18n';

const { width, height, } = Dimensions.get('window');

export const DeviceOrientationHint = () => (
    <View style={{
        padding        : 16,
        flex           : 1,
        alignItems     : 'center',
        justifyContent : 'center',
        transform      : [
            {
                rotate : '-90deg',
            },
        ],
    }}>
        <Image
            style={{
                width  : 256,
                height : 256,
                margin : 32,
            }}
            tintColor='#fafafa'
            resizeMethod='scale'
            resizeMode='contain'
            source={require('../assets/rotation.png')} />
        <Text
            style={{
                width     : Math.min(width, height) - 64,
                textAlign : 'center',
            }}
            variant='headlineMedium'>{t('errors.orientation.incorrect')}</Text>
    </View>
);
