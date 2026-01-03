import React from "react";
import { Dimensions, Platform, StyleSheet, View } from "react-native";
import {
  Text,
  Switch,
  Card,
  RadioButton,
  Button,
  Surface,
} from "react-native-paper";
import { AppTheme } from "../App";
import { useTheme } from "react-native-paper/src/core/theming";
import { TouchableWithoutFeedback } from "react-native-gesture-handler";
import { PickerIOS } from "@react-native-picker/picker";
import { useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import { useDispatch } from "react-redux";
import { clearImages } from "../store/slices/recordSlice";
import { saveOfflineAsset } from "../store/asyncThunks/AssetSaveOffline";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";

const DEVICE_WIDTH = Dimensions.get("screen").width;
const DEVICE_HEIGHT = Dimensions.get("screen").height;

type SelectedOption = "gps" | "frequency";

type RecordModeScreenProps = StackScreenProps<RootStackParamList, "RecordMode">;

export default function RecordModeScreen(props: RecordModeScreenProps) {
  const {
    navigation,
    route: {
      params: { runName, selectedCategory, id, title, asset },
    },
  } = props;
  const theme = useTheme<AppTheme>();
  const styles = useStyles(theme);

  const [gpsRadius, setGpsRadius] = React.useState("25");
  const [frequency, setFrequency] = React.useState("5");
  const [autoCapture, setAutoCapture] = React.useState(true);
  const gps = useSelector((state: RootState) => state.record.config.gps);
  const [selectedOption, setSelectedOption] =
    React.useState<SelectedOption>("frequency");

  const handleOptionChange = (option: string) => {
    setSelectedOption(option as SelectedOption);
  };

  const dispatch = useDispatch<AppDispatch>();

  const handleClickStart = () => {
    navigation.navigate("Record", {
      config: {
        asset: {
          id: id,
          title: title,
          images: [],
          extraData: null,
          savedAt: new Date().toUTCString(),
          categoryId: String(selectedCategory),
          runId: null,
          runname: runName,
        },
        gpsRadius: Number(gpsRadius),
        frequency,
        autoCapture,
        gps,
        selectedMode: selectedOption,
        run: {
          runId: null,
          runName: runName,
          category: String(selectedCategory),
        },
      },
      insertId: undefined,
      asset: asset,
    });
    dispatch(clearImages());
    // dispatch(
    //   saveOfflineAsset({
    //     asset: {
    //       id: id,
    //       title: title,
    //       images: [],
    //       extraData: null,
    //       savedAt: new Date().toUTCString(),
    //       categoryId: String(selectedCategory),
    //       runId: null,
    //       runname: runName,
    //     },
    //     onSuccess: (insertId: number | undefined) => {
    //       dispatch(clearImages());
    //       navigation.navigate("Record", {
    //         config: {
    //           asset: {
    //             id: id,
    //             title: title,
    //             images: [],
    //             extraData: null,
    //             savedAt: new Date().toUTCString(),
    //             categoryId: String(selectedCategory),
    //             runId: null,
    //             runname: runName,
    //           },
    //           gpsRadius: Number(gpsRadius),
    //           frequency,
    //           isManual: manual,
    //           gps,
    //           selectedMode: selectedOption,
    //           run: {
    //             runId: null,
    //             runName: runName,
    //             category: String(selectedCategory),
    //           },
    //         },
    //         insertId,
    //         asset: asset,
    //       });
    //     },
    //   })
    // );
  };

  return (
    <>
      <View style={styles.container}>
        <View
          style={{
            borderRadius: 8,
            display: "flex",
            padding: 8,
            justifyContent: "center",
            alignItems: "center",
            marginHorizontal: 8,
            marginBottom: 16,
          }}
        >
          <Text style={styles.instructionText}>
            Choose the GPS distance and photo click frequency. For manual
            control, turn off auto capture.
          </Text>
        </View>

        {/* Manual */}
        <View style={styles.toggleRow}>
          <Text style={styles.label}>Auto Capture</Text>
          <Switch
            value={autoCapture}
            onValueChange={() => setAutoCapture((prevstate) => !prevstate)}
          />
        </View>

        {autoCapture && (
          <>
            <Card style={{ marginBottom: 16 }} mode="outlined">
              <Card.Content>
                <Text style={styles.label}>GPS / Frequency</Text>
                <View style={styles.radioContainer}>
                  <RadioButton.Group
                    onValueChange={handleOptionChange}
                    value={selectedOption}
                  >
                    <View style={styles.radioButtonItem}>
                      <RenderRadioButtonOption
                        label="GPS"
                        value="gps"
                        setter={handleOptionChange}
                      />
                    </View>
                    <View style={styles.radioButtonItem}>
                      <RenderRadioButtonOption
                        label="Frequency"
                        value="frequency"
                        setter={handleOptionChange}
                      />
                    </View>
                  </RadioButton.Group>
                </View>

                {/* GPS Options */}
                {selectedOption === "gps" ? (
                  <>
                    {/* GPS */}
                    <Text style={styles.label}>GPS</Text>
                    <View>
                      {Platform.OS === "ios" ? (
                        <>
                          <PickerIOS
                            selectedValue={gpsRadius}
                            onValueChange={(itemValue, itemIndex) =>
                              setGpsRadius(itemValue as string)
                            }
                          >
                            <PickerIOS.Item label="5m" value="5" />
                            <PickerIOS.Item label="15m" value="15" />
                            <PickerIOS.Item label="20m" value="20" />
                            <PickerIOS.Item label="25m" value="25" />
                          </PickerIOS>
                        </>
                      ) : (
                        <>
                          <RadioButton.Group
                            onValueChange={(newValue) => setGpsRadius(newValue)}
                            value={gpsRadius}
                          >
                            <RenderRadioButtonOption
                              label="5m"
                              value="5"
                              setter={setGpsRadius}
                            />
                            <RenderRadioButtonOption
                              label="15m"
                              value="15"
                              setter={setGpsRadius}
                            />
                            <RenderRadioButtonOption
                              label="20m"
                              value="20"
                              setter={setGpsRadius}
                            />
                            <RenderRadioButtonOption
                              label="25m"
                              value="25"
                              setter={setGpsRadius}
                            />
                          </RadioButton.Group>
                        </>
                      )}
                    </View>
                  </>
                ) : null}

                {selectedOption === "frequency" && (
                  <>
                    {/* Frequency */}
                    <Text style={styles.label}>Frequency</Text>
                    <View>
                      {Platform.OS === "ios" ? (
                        <PickerIOS
                          selectedValue={frequency}
                          onValueChange={(itemValue, itemIndex) =>
                            setFrequency(itemValue as string)
                          }
                        >
                          <PickerIOS.Item label="5s" value="5" />
                          <PickerIOS.Item label="10s" value="10" />
                          <PickerIOS.Item label="15s" value="15" />
                          <PickerIOS.Item label="20s" value="20" />
                          <PickerIOS.Item label="25s" value="25" />
                          <PickerIOS.Item label="30s" value="30" />
                        </PickerIOS>
                      ) : (
                        <RadioButton.Group
                          onValueChange={(newValue) => setFrequency(newValue)}
                          value={frequency}
                        >
                          <RenderRadioButtonOption
                            label="5s"
                            value="5"
                            setter={setFrequency}
                          />
                          <RenderRadioButtonOption
                            label="10s"
                            value="10"
                            setter={setFrequency}
                          />
                          <RenderRadioButtonOption
                            label="15s"
                            value="15"
                            setter={setFrequency}
                          />
                          <RenderRadioButtonOption
                            label="20s"
                            value="20"
                            setter={setFrequency}
                          />
                        </RadioButton.Group>
                      )}
                    </View>
                  </>
                )}
              </Card.Content>
            </Card>
          </>
        )}
        <Button
          mode="contained"
          onPress={handleClickStart}
          style={styles.fullWidthButton}
        >
          Start
        </Button>
      </View>
    </>
  );
}

type RadioButtonOptionProps = {
  label: string;
  value: string;
  setter: (value: string) => void;
};

const RenderRadioButtonOption: React.FC<RadioButtonOptionProps> = ({
  value,
  label,
  setter,
}) => {
  const styles = useStyles(useTheme());
  return (
    <TouchableWithoutFeedback onPress={() => setter(value)}>
      <View style={styles.optionRow}>
        <RadioButton value={value} />
        <Text style={{ width: 400 }}>{label}</Text>
      </View>
    </TouchableWithoutFeedback>
  );
};

const useStyles = (theme: AppTheme) =>
  StyleSheet.create({
    instructionText: {
      fontSize: 14,
      marginBottom: 20,
      textAlign: "center",
      letterSpacing: 0.2,
    },
    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      marginBottom: 16,
    },
    label: {
      fontWeight: "bold",
      textAlign: "left",
      marginBottom: 10,
      fontSize: 18,
    },
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      width: "50%",
    },
    radioContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 15,
      width: DEVICE_WIDTH,
    },
    radioButtonItem: {
      flexDirection: "row",
      alignItems: "center",
      marginRight: 16,
      width: DEVICE_WIDTH, // Adjust the margin as needed
    },
    radioButtonLabel: {
      marginLeft: 8,
      width: DEVICE_WIDTH, // Adjust the margin as needed
    },
    fullWidthButton: {
      width: "100%",
      marginTop: 10,
      marginBottom: 20,
    },
    container: {
      paddingHorizontal: 20,
      paddingTop: 10,
      marginTop: 24,
      width: "100%",
    },
  });
