import { Platform } from 'react-native'
import { MD3LightTheme } from 'react-native-paper'

export const FONT_FAMILY_NAME = "DINNextLTPro"
export const FONT_FAMILY_CONDENSED_NAME= "DINNextLTPro-condensed"

const FONT_FAMILY = Platform.select({
    ios: FONT_FAMILY_NAME,
    android: FONT_FAMILY_NAME,
    default: FONT_FAMILY_NAME,
})

const FONT_FAMILY_CONDENSED = Platform.select({
    ios: FONT_FAMILY_CONDENSED_NAME,
    android: FONT_FAMILY_CONDENSED_NAME,
    default: FONT_FAMILY_CONDENSED_NAME,
})





export const fontConfig = {
   ...MD3LightTheme.fonts,
   bodySmall: {
        ...MD3LightTheme.fonts.bodySmall,
        fontFamily: FONT_FAMILY,
    },
    bodyMedium: {
        ...MD3LightTheme.fonts.bodyMedium,
        fontFamily: FONT_FAMILY,
    },
    bodyLarge: {
        ...MD3LightTheme.fonts.bodyLarge,
        fontFamily: FONT_FAMILY,
    },
    displaySmall: {
        ...MD3LightTheme.fonts.displaySmall,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    displayMedium: {
        ...MD3LightTheme.fonts.displayMedium,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    displayLarge: {
        ...MD3LightTheme.fonts.displayLarge,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    headlineSmall: {
        ...MD3LightTheme.fonts.headlineSmall,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    headlineMedium: {
        ...MD3LightTheme.fonts.headlineMedium,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    headlineLarge: {
        ...MD3LightTheme.fonts.headlineLarge,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    titleSmall: {
        ...MD3LightTheme.fonts.titleSmall,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    titleMedium: {
        ...MD3LightTheme.fonts.titleMedium,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    titleLarge: {
        ...MD3LightTheme.fonts.titleLarge,
        fontFamily: FONT_FAMILY_CONDENSED,
    },
    captionSmall: {
        ...MD3LightTheme.fonts.labelSmall,
        fontFamily: FONT_FAMILY,
    },
    captionMedium: {
        ...MD3LightTheme.fonts.labelMedium,
        fontFamily: FONT_FAMILY,
    },
    captionLarge: {
        ...MD3LightTheme.fonts.labelLarge,
        fontFamily: FONT_FAMILY,
    },
    labelSmall: {
        ...MD3LightTheme.fonts.labelSmall,
        fontFamily: FONT_FAMILY,
    },
    labelMedium: {
        ...MD3LightTheme.fonts.labelMedium,
        fontFamily: FONT_FAMILY,
    },
    labelLarge: {
        ...MD3LightTheme.fonts.labelLarge,
        fontFamily: FONT_FAMILY,
    },
    default: {
        ...MD3LightTheme.fonts.default,
        fontFamily: FONT_FAMILY,
    },
}