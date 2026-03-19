import { BackHandler, } from 'react-native';
import { Button, Dialog, Portal, Text, } from 'react-native-paper';

import { t } from '../i18n';

export const StatusDialog = ({
    status,
} : {
    status : 'connecting' | 'connected' | 'disconnected' | 'error',
}) => {
    const handleExit = () => BackHandler.exitApp();

    return (
        <Portal>
            <Dialog
                dismissable={false}
                visible={status === 'connecting' || status === 'disconnected'}>
                <Dialog.Title>{t(status === 'disconnected' ? 'labels.status.disconnected' : 'labels.status.error')}</Dialog.Title>
                <Dialog.Content>
                    <Text variant='bodyMedium'>
                        {t(status === 'disconnected' ? 'labels.status.new_connection' : 'labels.status.connection_error')}
                    </Text>
                </Dialog.Content>
                {status === 'disconnected' && (
                    <Dialog.Actions>
                        <Button onPress={handleExit}>{t('actions.exit')}</Button>
                    </Dialog.Actions>
                )}
            </Dialog>
        </Portal>
    );
};
