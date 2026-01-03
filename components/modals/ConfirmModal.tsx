import React from "react";
import { Dialog, Portal, Text, Button } from "react-native-paper";

type Props = {
  visible: boolean;
  title: string;
  onDismiss: () => void;
  description: string;
  dialogActions: React.ReactNode;
};

const ConfirmModal = (props: Props) => {
  return (
    <Portal>
      <Dialog
        style={{ padding: 8 }}
        visible={props.visible}
        onDismiss={props.onDismiss}
      >
        <Dialog.Title>{props.title}</Dialog.Title>
        <Dialog.Content>
          <Text>{props.description}</Text>
        </Dialog.Content>
        <Dialog.Actions>{props.dialogActions}</Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

export default ConfirmModal;
