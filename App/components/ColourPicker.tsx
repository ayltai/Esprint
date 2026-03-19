import { Button, Dialog, } from 'react-native-paper';
import ColorPicker, { type ColorFormatsObject, Panel5, } from 'reanimated-color-picker';

import { t } from '../i18n';

export const ColourPicker = ({
    open = false,
    selectedColour,
    onClose,
    onColourSelected,
} : {
    open?             : boolean,
    selectedColour?   : string,
    onClose?          : () => void,
    onColourSelected? : (colour : string) => void,
}) => {
    const handleColourSelected = (colours : ColorFormatsObject) => onColourSelected && onColourSelected(colours.hex);

    return (
        <Dialog
            style={{
                width     : 320,
                height    : 324,
                alignSelf : 'center',
            }}
            dismissable={false}
            visible={open}>
            <Dialog.Content>
                <ColorPicker
                    style={{
                        width : 272,
                    }}
                    value={selectedColour}
                    onChangeJS={handleColourSelected}>
                    <Panel5 />
                </ColorPicker>
            </Dialog.Content>
            <Dialog.Actions>
                <Button onPress={onClose}>{t('actions.cancel')}</Button>
            </Dialog.Actions>
        </Dialog>
    );
};
