import React from "react";
import { View, Text } from "react-native";

type Props = {};
const ResetPassword = (props: Props) => {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Reset Password</Text>
    </View>
  );
};
export default ResetPassword;
