import {CapturedImage} from "../../pages/RecordScreen";
import {useState} from "react";
import {getImagesByAssetId, getImagesByRowId} from "../../database/Queries";
import {Toast} from "react-native-toast-message/lib/src/Toast";

type Props = {
    from: 'asset' | 'run',
    id: number,
}


const useOfflineCapturedImages = ({ from, id  }: Props) => {
    const [capturedImages, setCapturedImages] = useState<CapturedImage[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    async function getImages() {
        if (from === 'asset') {
            try {
                setLoading(true);
                const images =  await getImagesByAssetId(id.toString());
                setCapturedImages(images as CapturedImage[]);
                setLoading(false);
            }catch (error) {
                setLoading(false);
                Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: 'Something went wrong',
                })
            }
        } else if (from === 'run') {
            try {
                setLoading(true);
                const images =  await getImagesByRowId(id.toString());
                setCapturedImages(images as CapturedImage[]);
                setLoading(false);
            }catch (error) {
                setLoading(false);
                Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: 'Something went wrong',
                })
            }
        }
    }

    function setUpdatedCapturedImages(images: CapturedImage[]) {
        setCapturedImages(images);
    }

    return { images: capturedImages, loading };
}


export default useOfflineCapturedImages;