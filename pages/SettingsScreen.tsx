import React from "react";
import { View, StyleSheet, Dimensions, SwitchChangeEvent } from "react-native";
import { AppTheme } from "../App";
import {
  useTheme,
  Text,
  IconButton,
  Surface,
  Avatar,
  Divider,
  Button,
  Switch,
} from "react-native-paper";
import Icon from "react-native-paper/src/components/Icon";
import { useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import { ScrollView, TouchableOpacity } from "react-native-gesture-handler";
import { useDispatch } from "react-redux";
import ConfirmModal from "../components/modals/ConfirmModal";
import { logout } from "../store/slices/authSlice";
import { clearAppCache } from "../store/asyncThunks/AppCacheClear";
import { RootStackParamList } from "../types";
import { StackScreenProps } from "@react-navigation/stack";
import {
  toggleFocusDepth,
  toggleZoom,
} from "../store/slices/cameraSettingsSlice";
import { changeAndSaveCameraSettings } from "../store/asyncThunks/AppSettings";

const DEVICE_WIDTH = Dimensions.get("screen").width;
const DEVICE_HEIGHT = Dimensions.get("screen").height;

type SettingsScreenProps = StackScreenProps<RootStackParamList, "Settings">;

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const styles = createStyles(theme);
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const focusDepth = useSelector(
    (state: RootState) => state.cameraSettings.focusDepth
  );

  const zoom = useSelector((state: RootState) => state.cameraSettings.zoom);

  const handleToggleZoom = () =>
    dispatch(
      changeAndSaveCameraSettings({
        settings: {
          zoom: !zoom,
          focusDepth,
        },
        action: toggleZoom,
      })
    );

  const handleToggleFocusDepth = () =>
    dispatch(
      changeAndSaveCameraSettings({
        settings: {
          zoom,
          focusDepth: !focusDepth,
        },
        action: toggleFocusDepth,
      })
    );

  const handleLogout = () => {
    dispatch(logout() as any);
  };

  const [openCacheModal, setOpenCacheModal] = React.useState(false);

  const openClearCacheModal = () => setOpenCacheModal(true);
  const closeClearCacheModal = () => setOpenCacheModal(false);

  const onClearAppCache = () => {
    dispatch(
      clearAppCache({
        onSuccess: closeClearCacheModal,
      }) as any
    );
  };

  return (
    <View style={styles.container}>
      <ConfirmModal
        title="Clear App Cache"
        description="Are you sure you want to clear the app cache? This will delete all the data that is stored locally on your device."
        visible={openCacheModal}
        onDismiss={closeClearCacheModal}
        dialogActions={
          <>
            <Button onPress={closeClearCacheModal}>Cancel</Button>
            <Button
              style={{ marginLeft: 8 }}
              onPress={onClearAppCache}
              mode="contained-tonal"
            >
              Clear cache
            </Button>
          </>
        }
      />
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
            Settings
          </Text>
        </View>
      </View>
      <View style={styles.settingsSection}>
        <Surface style={styles.section}>
          <View style={styles.profile}>
            <Avatar.Icon
              icon="account"
              size={40}
              style={{
                backgroundColor: theme?.colors?.secondary,
              }}
              color="white"
            />
            <Text
              variant="headlineSmall"
              style={{
                textAlign: "center",
                paddingHorizontal: 16,
                marginBottom: 3,
              }}
            >
              {user?.name}
            </Text>
          </View>
          <Divider style={{ width: "100%", marginTop: 8, height: 1 }} />
          <ScrollView>
            <View style={styles.optionSection}>
              {/* <Text variant="titleLarge" style={{ color: "#ADADAD" }}>
                Account
              </Text>
              <TouchableOpacity
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 16,
                }}
              >
                <Text variant="bodyMedium">Change Password</Text>
                <Icon
                  source="arrow-right"
                  size={24}
                  color={theme?.colors?.primary}
                />
              </TouchableOpacity> */}

              <Text
                variant="titleLarge"
                style={{ color: "#ADADAD", marginTop: 16 }}
              >
                Camera
              </Text>
              <TouchableOpacity
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 16,
                }}
                onPress={handleToggleFocusDepth}
              >
                <Text variant="bodyMedium">Auto Focus</Text>
                <Switch
                  value={focusDepth}
                  onChange={
                    handleToggleFocusDepth as (e: SwitchChangeEvent) => void
                  }
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleToggleZoom}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 16,
                }}
              >
                <Text variant="bodyMedium">Zoom</Text>
                <Switch
                  value={zoom}
                  onChange={handleToggleZoom as (e: SwitchChangeEvent) => void}
                />
              </TouchableOpacity>
              <Text
                variant="titleLarge"
                style={{ color: "#ADADAD", marginTop: 16 }}
              >
                Other
              </Text>
              <Button
                mode="contained"
                style={{
                  marginTop: 24,
                  backgroundColor: theme?.colors?.primary,
                  width: "100%",
                }}
                onPress={openClearCacheModal}
                icon={"delete"}
              >
                Clear App Cache
              </Button>
              <Button
                mode="contained"
                icon={"logout"}
                style={{
                  marginTop: 8,
                  backgroundColor: theme?.colors?.primary,
                  width: "100%",
                  marginBottom: 16,
                }}
                onPress={handleLogout}
              >
                Logout
              </Button>
            </View>
          </ScrollView>
        </Surface>
      </View>
    </View>
  );
};

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    optionSection: {
      display: "flex",
      flexDirection: "column",
      marginTop: 16,
      paddingHorizontal: 24,
    },
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.background,
      position: "relative",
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
    settingsSection: {
      position: "absolute",
      top: DEVICE_HEIGHT * 0.15,
      width: DEVICE_WIDTH,
    },
    section: {
      backgroundColor: theme?.colors?.surface,
      width: DEVICE_WIDTH * 0.9,
      minHeight: DEVICE_HEIGHT * 0.5,
      borderRadius: 16,
      alignSelf: "center",
      display: "flex",
      shadowColor: "#000",
    },
    profile: {
      display: "flex",
      alignItems: "center",
      marginTop: 16,
      flexDirection: "row",
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
  });

export default SettingsScreen;
