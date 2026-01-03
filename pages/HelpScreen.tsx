import React from "react";
import { StackScreenProps } from "@react-navigation/stack";
import { View, StyleSheet } from "react-native";
import { Card, IconButton, Text } from "react-native-paper";
import { useTheme } from "react-native-paper/src/core/theming";
import { Dimensions } from "react-native";

import { RootStackParamList } from "../types";
import { AppTheme } from "../App";
import { Image } from "react-native";

type HelpScreenProps = StackScreenProps<RootStackParamList, "Help">;

const DEVICE_HEIGHT = Dimensions.get("screen").height;
const DEVICE_WIDTH = Dimensions.get("screen").width;

const HelpScreen: React.FC<HelpScreenProps> = ({ navigation }) => {
  const theme = useTheme<AppTheme>();

  const styles = useStyles(theme);
  return (
    <View style={styles.container}>
      <View style={styles.headerBackground}>
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            marginTop: DEVICE_HEIGHT * 0.06,
            paddingHorizontal: 18,
            width: DEVICE_WIDTH,
          }}
        >
          <IconButton
            icon="arrow-left"
            size={16}
            mode="outlined"
            iconColor="white"
            style={{ borderColor: "white" }}
            onPress={() => navigation.goBack()}
          />
          <Text variant="headlineMedium" style={styles.settingTitle}>
            Help
          </Text>
        </View>
      </View>
      <View style={styles.mainCard}>
        <Card style={{ padding: 8 }}>
          <Card.Title
            titleStyle={styles.title}
            title="Welcome to Indra's DAM"
          />
          <Card.Content style={{ padding: 12 }}>
            <Image
              source={require("../assets/images/apple-icon.png")}
              style={{
                width: Dimensions.get("screen").height / 6,
                height: Dimensions.get("screen").height / 6,
                alignSelf: "center",
                marginBottom: 20,
              }}
            />
            <Text variant="bodyMedium">
              In disaster situations, a swift and effective response is crucial.
              However, when the dust settles, the water recedes and the fires
              are out, the work of recovery begins. This is where Indra’s DAM
              comes into play. Indra’s DAM is a mobile application that allows
              users to record and track damage to assets in the field. It allows
              users to record the location of assets, the type of damage and the
              severity of the damage. This information can then be used to
              inform recovery/reconstruction efforts.
            </Text>
            <Image
              source={require("../assets/images/indras-logo-blue.png")}
              style={{
                marginTop: 32,
                height: Dimensions.get("screen").height / 20,
                resizeMode: "contain",
                alignSelf: "center",
              }}
            />
          </Card.Content>
        </Card>
      </View>
    </View>
  );
};

const useStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.background,
      position: "relative",
    },
    mainCard: {
      minHeight: DEVICE_HEIGHT * 0.4,
      position: "absolute",
      top: DEVICE_HEIGHT * 0.15,
      width: DEVICE_WIDTH * 0.9,
      marginHorizontal: 16,
    },
    title: {
      fontSize: 24,
      lineHeight: 50,
      fontWeight: "bold",
      textAlign: "left",
      paddingTop: 8,
    },
    headerBackground: {
      backgroundColor: theme?.colors?.primary,
      height: DEVICE_HEIGHT * 0.5,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      display: "flex",
    },
    settingTitle: {
      fontWeight: "bold",
      color: "white",
      paddingHorizontal: 16,
      textAlign: "center",
    },
  });

export default HelpScreen;
