import {
  useGetAssetTypeQuery,
  useGetSingleAssetQuery,
} from "../../store/services/PhotoProjectApi";
import { AssetDetailProps } from "../../components/AssetDetails";
import { useEffect, useState } from "react";
import { CapturedImage } from "../../pages/RecordScreen";
import { getImagesByAssetId } from "../../database/Queries";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";


type AssetData = Omit<AssetDetailProps, "imageGridProps">;

const useAssetDetail = (id: string) => {
  const [assetData, setAssetData] = useState<AssetData>({
    asset: {
      title: "",
      gps: {
        latitude: 0,
        longitude: 0,
      },
      type: "",
    },
  });
  const [assetImages, setAssetImages] = useState<CapturedImage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [skipData, setSkipData] = useState(true);

  const {
    data,
    isLoading,
    error,
    isError,
    isSuccess: isAssetDataFetchSuccess,
  } = useGetSingleAssetQuery(id,{skip:skipData});

  useEffect(() => {
    const checkConnectivityAndFetchData = async () => {
      const isConnected = await NetInfo.fetch().then(
        (state: NetInfoState) => state.isConnected
      );

      if (isConnected) {
        setSkipData(false);
      } 
    };

    checkConnectivityAndFetchData();
  }, []);

  const { data: Category, isSuccess: isCategoryFetchSuccess } =
    useGetAssetTypeQuery({});

  useEffect(() => {
    if (data) {
      setAssetData(data);
    }
  }, [data]);

  useEffect(() => {
    if (isCategoryFetchSuccess && isAssetDataFetchSuccess) {
      setAssetData({
        ...data,
        asset: {
          ...data.asset,
          type: Category?.find((item) => item.value === data.asset.type)
            ?.label as string,
        },
      });
    }
  }, [isAssetDataFetchSuccess, isCategoryFetchSuccess]);

  async function getImages() {
    try {
      setLoading(true);
      const images = await getImagesByAssetId(id.toString());
      setAssetImages(images as CapturedImage[]);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Something went wrong",
      });
    }
  }

  useEffect(() => {
    getImages();
  }, []);

  return {
    assetData,
    isLoadingAssets: isLoading,
    isLoadingImages: loading,
    error,
    isError,
    assetImages,
    isAssetDataFetchSuccess,
    isCategoryFetchSuccess,
  };
};

export default useAssetDetail;
