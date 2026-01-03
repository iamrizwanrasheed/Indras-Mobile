import { useEffect, useState } from "react";
import { useGetListOfAssetsQuery } from "../../store/services/PhotoProjectApi";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { insertMultipleAssets, getAllAssets } from "../../database/Queries";

type Assets = {
  id: string;
  title: string;
  runs: { id: any; runName: any; category: any }[];
  is_synced:number
}[];

const useAssetList = () => {
  const [assets, setAssets] = useState<Assets | []>([]);
  const [skipData, setSkipData] = useState(true);

  const { data, ...rest } = useGetListOfAssetsQuery({}, {
    skip: skipData,
  });

  const getAllAssetsFromDb = async () => {
    const assets = await getAllAssets();
    const orderedData = assets?.sort((item1: any, item2: any): any => {
      if (
        item1?.title?.toLowerCase()?.charCodeAt(0) >
        item2?.title?.toLowerCase()?.charCodeAt(0)
      ) {
        return 1;
      } else {
        return -1;
      }
    });
    setAssets(orderedData as Assets);
  };
  
  useEffect(() => {
    const checkConnectivityAndFetchData = async () => {
      const isConnected = await NetInfo.fetch().then(
        (state: NetInfoState) => state.isConnected
      );

      if (isConnected) {
        setSkipData(false);
      } else {
        getAllAssetsFromDb();
      }
    };
    
    checkConnectivityAndFetchData();
  }, []);

  useEffect(() => {
    if (data) {
      const transformedData = data.map((asset) => ({
        ...asset,
        id: parseInt(asset.id, 10),
      }));
      insertMultipleAssets(transformedData);
      getAllAssetsFromDb();
    }
  }, [data]);

  // const searchByTitle = (text: string) => {
  //   const filteredAssets = data?.filter((asset: any) =>
  //     asset.title.toLowerCase().includes(text.toLowerCase())
  //   );
  //   setAssets(filteredAssets as Assets);
  // };

  return { 
    assets, 
    // searchByTitle, 
    getAllAssetsFromDb,
    ...rest };
};

export default useAssetList;
