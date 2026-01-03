import React from "react";
import { View, StyleSheet, Dimensions, Image } from "react-native";
import { Button, Text, IconButton } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const DEVICE_HEIGHT = Dimensions.get("screen").height;

  return (
    <>
      <SafeAreaView>
        <View style={styles.container}>
          <View>
            <Text
              variant="headlineMedium"
              style={{ textAlign: "center", marginBottom: 10 }}
            >
              RICHMOND VALLEY COUNCIL
            </Text>
            <Text
              variant="displayMedium"
              style={{ textAlign: "center", marginVertical: 40 }}
            >
              Welcome!{" "}
            </Text>
          </View>
          <View
            style={{
              marginBottom: DEVICE_HEIGHT * 0.2,
            }}
          >
            <Button
              mode="contained"
              onPress={() =>
                navigation.navigate("ManageAssets", {
                  isRecord: false,
                })
              }
              labelStyle={{ fontSize: 24, lineHeight: 50 }}
              style={{ width: "100%", marginTop: 15, marginBottom: 15 }}
              contentStyle={{ flexDirection: "row-reverse" }}
              icon="map-legend"
            >
              Manage Assets
            </Button>

            <Button
              mode="contained"
              onPress={() => navigation.navigate("PreviousRuns")}
              labelStyle={{ fontSize: 24, lineHeight: 50 }}
              style={{ width: "100%", marginTop: 15, marginBottom: 15 }}
              contentStyle={{ flexDirection: "row-reverse" }}
              icon="map-marker-path"
            >
              Previous Runs
            </Button>

            <Button
              mode="contained"
              onPress={() =>
                navigation.navigate("ManageAssets", {
                  isRecord: true,
                })
              }
              labelStyle={{ fontSize: 24, lineHeight: 50 }}
              style={{ width: "100%", marginTop: 15, marginBottom: 15 }}
              contentStyle={{ flexDirection: "row-reverse" }}
              icon="camera"
            >
              Record Asset
            </Button>
          </View>
          <View
            style={{
              flexDirection: "row",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <IconButton
              mode="contained-tonal"
              icon="help-circle-outline"
              size={30}
              onPress={() => navigation.push("Help")}
            />
            <Image
              source={require("../assets/images/indras-logo-blue.png")}
              style={{
                height: 60,
                width: 150,
                resizeMode: "contain",
                alignSelf: "center",
              }}
            />
            <IconButton
              mode="contained-tonal"
              icon="cog"
              size={30}
              onPress={() => {
                navigation.push("Settings");
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    justifyContent: "space-between",
    padding: 16,
  },
});

export default HomeScreen;
