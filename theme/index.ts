import { MD3LightTheme, configureFonts } from "react-native-paper"
import { ThemeProp } from "react-native-paper/lib/typescript/types"
import { fontConfig } from "./fontConfig";


const colors = {
    orange: "#F2782C",
    primary: "#274F73",
    dark: "#4E5D63",
    accent: "#85bbc7",
    light: "#E9F0F2",
  };
  

const theme: ThemeProp = {
   ...MD3LightTheme,
  roundness: 8,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    primaryContainer: colors.light,
    onPrimary: colors.light,
    onPrimaryContainer: colors.accent,
  },
    fonts: configureFonts({
        config: fontConfig,
        isV3: true,
    }),

}



export default theme