import React from "react";
import { Platform, View } from "react-native";
import { Picker as AndroidPicker, PickerIOS } from "@react-native-picker/picker";
import { ItemValue } from "@react-native-picker/picker/typings/Picker";

export type SelectItem = {
  value: string | number;
  label: string;
};

type Props = {
  items: SelectItem[];
  onValueChange: (itemValue: ItemValue, itemIndex: number) => void
  value: string | number | undefined;
};

const NativeSelect = (props: Props) => {
  return (
    <>
      {Platform.OS === "ios" ? (
        <View>
          <PickerIOS
            selectedValue={props.value}
            onValueChange={props.onValueChange}
          >
            {props?.items?.length &&
              props?.items?.map((item, index) => {
                return (
                  <PickerIOS.Item
                    key={index}
                    label={item?.label}
                    value={item?.value}
                  />
                );
              })}
          </PickerIOS>
        </View>
      ) : (
        <View>
        <AndroidPicker
          selectedValue={props.value as string}
          style={{ width: "auto" }}
          onValueChange={props.onValueChange}
        >
          {props?.items?.length &&
            props?.items?.map((item, index) => {
              return (
                <AndroidPicker.Item
                  key={index}
                  label={item?.label}
                  value={item?.value}
                />
              );
            })}
        </AndroidPicker>
        </View>
      )}
    </>
  );
};

export default NativeSelect;
