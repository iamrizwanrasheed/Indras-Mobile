import {useEffect, useState} from "react";
import {loadOfflineAssets, OfflineAsset} from "../../store/asyncThunks/AssetSaveOffline";
import {useDispatch, useSelector} from "react-redux";
import {AppDispatch, RootState} from "../../store/store";


const usePreviousRuns = () => {
    const dispatch = useDispatch<AppDispatch>();
    const [previousRuns, setPreviousRuns] = useState<OfflineAsset[] | []>([]);
    const previousRunsFromStore = useSelector((state: RootState) => state.saveAsset.savedAssets);

    useEffect(() => {
        setPreviousRuns(previousRunsFromStore as OfflineAsset[]);
    }, [previousRunsFromStore])

    useEffect(() => {
        dispatch(loadOfflineAssets());
    }, [])

    async function refreshPreviousRuns() {
        dispatch(loadOfflineAssets());
    }

     function getPreviousRunById(id: number) {
        return previousRunsFromStore?.find((run: any) => run.row_id === id);
    }

    function filterBySyncedStatus(status: boolean) {
        const filteredRuns = previousRunsFromStore?.filter((run: any) => run.is_synced === status);
        setPreviousRuns(filteredRuns as OfflineAsset[]);
    }
    const filterBySynced = (option: string) => {
        switch (option) {
            case 'synced':
                filterBySyncedStatus(true);
                break;
            case 'notSynced':
                filterBySyncedStatus(false);
                break;
            default:
                setPreviousRuns(previousRunsFromStore as OfflineAsset[]);
                break;
        }
    }

    return {previousRuns, filterBySynced, refreshPreviousRuns, getPreviousRunById};
}

export default usePreviousRuns;