import React, { useCallback, useState } from "react";
import {
  View,
  StyleSheet,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  TextInput,
  Text,
  useTheme,
} from "react-native-paper";
import { StackScreenProps } from "@react-navigation/stack";

import { useLoginMutation } from "../store/services/PhotoProjectApi";
import { RootStackParamList } from "../types";
import AppStorage from "../storage/AppStorage";
import { AuthResponse } from "../store/services/types";
import jwtDecode from "jwt-decode";
import { login, logout } from "../store/slices/authSlice";
import { useFocusEffect } from "@react-navigation/native";
import { AppDispatch } from "../store/store";
import { useDispatch } from "react-redux";
import { AppTheme } from "../App";

type LoginProps = StackScreenProps<RootStackParamList, "Login">;

export type DecodedToken = {
  exp: number;
  drupal: {
    uid: string;
  };
};

const LoginScreen: React.FC<LoginProps> = ({ navigation }) => {
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const [handleLoginApi, result] = useLoginMutation();
  const handleLogin = () => {
    handleLoginApi({
      name,
      pass,
    });
  };

  async function verifyToken() {
    try {
      setIsLoading(true);
      const token = (await AppStorage.load({
        key: "auth-token",
      })) as unknown as Omit<AuthResponse, "current_user">;

      const decodedToken = jwtDecode<DecodedToken>(token.access_token);
      if (decodedToken.exp * 1000 < Date.now() - 5 * 60 * 1000) {
        setIsLoading(false);
        dispatch(logout());
      } else {
        const user = await AppStorage.load({
          key: "current-user",
        });
        dispatch(login(user));
        setIsLoading(false);
        return navigation.navigate("Home");
      }
    } catch (e) {
      dispatch(logout());
      setIsLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      verifyToken();
    }, [navigation])
  );

  const theme = useTheme<AppTheme>();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            {isLoading ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ActivityIndicator animating={true} />
              </View>
            ) : (
              <>
                <View style={{ marginBottom: 47 }}>
                  <Image
                    source={require("../assets/images/apple-icon.png")}
                    style={{
                      width: Dimensions.get("screen").height / 3,
                      height: Dimensions.get("screen").height / 3,
                      alignSelf: "center",
                      marginBottom: 20,
                      marginTop: 60,
                    }}
                  />
                  <Text
                    variant="headlineLarge"
                    style={{
                      textAlign: "center",
                      fontWeight: "bold",
                      color: theme?.colors?.primary,
                    }}
                  >
                    DAMAGED ASSET MANAGER
                  </Text>
                </View>

                <View>
                  <TextInput
                    label="Username"
                    style={styles.input}
                    onChange={(e) => setName(e.nativeEvent.text)}
                    value={name}
                  />
                  <TextInput
                    label="Password"
                    value={pass}
                    onChange={(e) => setPass(e.nativeEvent.text)}
                    secureTextEntry
                    style={styles.input}
                  />
                  <View
                    style={{
                      width: Dimensions.get("window").width,
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "flex-end",
                      paddingHorizontal: 16,
                    }}
                  >
                    {/* <TouchableOpacity
                onPress={() => navigation.push("forgotPassword")}
                style={{ paddingHorizontal: 16 }}
              >
                <Text
                  style={{ color: theme?.colors?.primary }}
                  variant="labelLarge"
                >
                  Forgot password?
                </Text>
              </TouchableOpacity> */}
                  </View>

                  <Button
                    mode="contained"
                    onPress={handleLogin}
                    loading={result.isLoading}
                    disabled={result.isLoading}
                    style={{ marginTop: 8 }}
                  >
                    Log in
                  </Button>
                </View>

                <View style={{ marginTop: 47 }}>
                  <Image
                    source={require("../assets/images/indras-logo-blue.png")}
                    style={{
                      height: Dimensions.get("screen").height / 20,
                      resizeMode: "contain",
                      alignSelf: "center",
                      marginBottom: 30,
                    }}
                  />
                </View>
              </>
            )}
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  input: {
    marginBottom: 16,
  },
});

export default LoginScreen;
