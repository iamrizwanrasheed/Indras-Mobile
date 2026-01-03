import React, {useEffect, useState} from 'react';
import {Dimensions, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons'
import SectionedMultiSelect from 'react-native-sectioned-multi-select';
import {Text, useTheme} from "react-native-paper";

export type SelectItemProps = {
    name: string;
    id: number;
    children?: SelectItemProps[];

}

type Props = {
    onSelectedItemsChange: (selectedItems: any) => void;
    items: SelectItemProps[];
    isSingle?: boolean;
    label: string;
    displayKey: string;
    selectedItems: any;
    showChips?: boolean;
    onSelectItemObjectsChange?: (selectedItems: any) => void;
    onConfirm?: () => void;
}


const Multiselect = ({ showChips = false, ...props }: Props) => {
    const theme = useTheme();
    return (
        <View style={{ width: '100%' }}>
            <SectionedMultiSelect
                items={props.items}
                itemFontFamily={theme.fonts.labelMedium}
                subItemFontFamily={theme.fonts.labelMedium}
                IconRenderer={Icon as any}
                uniqueKey="id"
                subKey="children"
                selectText={props.label}
                displayKey={props.displayKey ? props.displayKey :"name"}
                modalWithTouchable={true}
                selectedIconOnLeft={true}
                showChips={showChips}
                showDropDowns={true}
                alwaysShowSelectText={true}
                readOnlyHeadings={true}
                expandDropDowns={true}
                onConfirm={props.onConfirm}
                single={props.isSingle}
                onSelectedItemObjectsChange={props.onSelectItemObjectsChange}
                searchPlaceholderText={"Search..."}
                subItemsFlatListProps={
                    {
                        style: {
                            backgroundColor: theme.colors.primaryContainer,
                            borderColor: theme.colors.primary,
                        },
                    }
                }
                colors={{
                    primary:  theme.colors.primary,
                    text: theme.colors.primary,
                    subText: theme.colors.onSurface,
                    success: theme.colors.primary,
                }}
                styles={{
                    container: {
                        marginTop:  Dimensions.get('screen').height * 0.2,
                        maxHeight: Dimensions.get('screen').height * 0.5,
                    },
                    chipContainer: {
                        backgroundColor: theme.colors.primaryContainer,
                        borderColor: theme.colors.primary,
                    },
                    chipText: {
                        color: theme.colors.onSurface,
                    },
                    chipsWrapper: {
                        backgroundColor: theme.colors.primaryContainer,
                        width: '100%',
                        padding: 8,
                        borderRadius: 8,
                    }
                }}
                onSelectedItemsChange={props.onSelectedItemsChange}
                selectedItems={props.selectedItems}
            />
        </View>
    )


}

export default Multiselect;