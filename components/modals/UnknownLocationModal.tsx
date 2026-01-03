import React from 'react'
import { Dialog, Portal, Text, Button } from "react-native-paper"
import {useNavigation} from "@react-navigation/native";
import {Platform, Linking} from "react-native";

type Props = {
    message: string | null,
    status: string | null,
    visible: boolean,
}

const UnknownLocationModal = (props: Props) => {
    const navigation = useNavigation();

    const handleDismiss = () => {
        navigation.goBack();
    }

    const onConfirm =  async () => {
        if (Platform.OS === "ios") {
           await Linking.openURL('app-settings:');
        } else {
            await Linking.openSettings();
        }
    }

    return (
        <Portal>
            <Dialog visible={props.visible} onDismiss={handleDismiss}>
                <Dialog.Title>GPS Service</Dialog.Title>
                <Dialog.Content>
                    <Text>{props.message}</Text>
                </Dialog.Content>
                <Dialog.Actions>
                    <Button onPress={handleDismiss}>Go back</Button>
                    <Button onPress={onConfirm}>Grant Permissions</Button>
                </Dialog.Actions>
            </Dialog>
        </Portal>
    )
}

export default UnknownLocationModal