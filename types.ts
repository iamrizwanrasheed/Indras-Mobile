import { CapturedImage } from "./pages/RecordScreen";
import { NavigationProp } from "@react-navigation/native";
import { OfflineAsset } from "./store/asyncThunks/AssetSaveOffline";

export type RecordConfigProps = {
  gpsRadius: number;
  gps: {
    lat: number;
    lon: number;
  };
  frequency: string;
  autoCapture: boolean;
  selectedMode: "gps" | "frequency";
  [key: string]: any
};

export type AssetDetails = {
  title: string;
  id: string;
};

export type SelectedAsset = {
  id: string;
  title: string;
  runs: {
    id: any;
    runName: any;
    category: any;
  }[];
};

type RecordModeScreenProps = {
  id: string;
  title: string;
  selectedCategory: string;
  runName: string;
  asset: SelectedAsset;
};

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  ManageAssets: {
    isRecord: boolean;
  };
  PreviousRuns: undefined;
  RecordAsset: {
    asset: SelectedAsset;
  };
  AssetView: {
    asset: AssetDetails & {
      row_id?: number;
    };
    screenName?: string;
  };
  AssetItem: {
    asset: AssetDetails & {
      row_id?: number;
    };
    isPreviousRun?: boolean;
  };
  Record: {
    config: RecordConfigProps & {
      run: {
        runId: string | null;
        runName: string;
        category: string;
      };
    };
    insertId: number | undefined;
    asset?: SelectedAsset;
  };
  CreateEntry: {
    asset: SelectedAsset;
    runs: {
      runId: string | null;
      runName: string;
      category: string;
    };
  };
  ImageDetails: {
    image: CapturedImage;
    mode: "view" | "edit";
    source: "db" | "store";
    meta?: {
      row_id: number;
      images: CapturedImage[];
    } | null;
  };
  PreviousRunDetails: {
    asset: OfflineAsset;
  };
  forgotPassword: undefined;
  Settings: undefined;
  RecordMode: RecordModeScreenProps;
  Help: undefined;
};

export type StackNavigation = NavigationProp<RootStackParamList>;
