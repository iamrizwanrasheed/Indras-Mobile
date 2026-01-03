import * as FileSystem from "expo-file-system";
import { CapturedImage } from "../pages/RecordScreen";

export async function deleteImages(images: CapturedImage[]) {
  await Promise.all(
    images.map(async (img) => {
      await FileSystem.deleteAsync(img.uri);
    })
  );
}

export async function moveImagesToPermanentStorage(images: CapturedImage[]) {
  const movedImages: CapturedImage[] = [];

  const dirInfo = await FileSystem.getInfoAsync(
    FileSystem.documentDirectory as string
  );

  for (const image of images) {
    const newUri = `${dirInfo.uri}/${image.uri.split("/").pop()}`;

    await FileSystem.moveAsync({
      from: image.uri,
      to: newUri,
    });

    movedImages.push({ ...image, uri: newUri });
  }

  return movedImages;
}

//remove everything from document directory

export async function clearDocumentDirectory() {
  const dirInfo = await FileSystem.getInfoAsync(
    FileSystem.documentDirectory as string
  );

  await deleteDirectoryContents(dirInfo.uri);
}

const deleteDirectoryContents = async (directoryUri: string) => {
  try {
    const contents = await FileSystem.readDirectoryAsync(directoryUri);

    // Iterate through the contents and delete each item
    await Promise.all(
      contents.map(async (item) => {
        const itemUri = `${directoryUri}/${item}`;
        await FileSystem.deleteAsync(itemUri, { idempotent: true });
        console.log(`Deleted: ${itemUri}`);
      })
    );

    console.log(`Deleted all contents of the directory: ${directoryUri}`);
  } catch (error) {
    console.error("Error deleting directory contents:", error);
  }
};
