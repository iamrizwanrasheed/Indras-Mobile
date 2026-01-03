// Type definitions for services

import { CapturedImage } from "../../pages/RecordScreen"

export type AuthResponse = {
    current_user: {
        uid: string,
        name: string,
    },
    csrf_token: string,
    logout_token: string,
    access_token: string,
}


export type AssetType = {
    tid: string,
    name: string
}

export type UploadAsset = {
    categoryId: number,
    assetId: number,
}

export type UploadAssetRequest = UploadAsset & {
    images: CapturedImage[],
}

export type UploadAssetResponse = {
    message: string,
}

export type AssetTypeResponse = AssetType[]


export type AssetItem = {
  assetid: string,
  category: string,
  runid: string,
  runname: string,
}

export type AssetResponse = {
  [key: string]: AssetItem[]
}


export type CreateAssetData =  {
  type: [{
      target_id: string
  }],
  title: [{
      value: string
  }],
  body: [{
      value: string
  }],
  field_asset_type:[ {
      target_id: string
  }],
  field_location: [{
      value: string
  }],
}


export type CreateAssetRequest = {
    data : CreateAssetData,
    images: CapturedImage[],
    categoryId: number,
    location: {
        lat: number,
        lon: number,
    }
}   

export type CreateAssetResponse = {
    body: {
      format: null | string;
      processed: string;
      summary: null | string;
      value: string;
    }[];
    changed: {
      format: string;
      value: string;
    }[];
    created: {
      format: string;
      value: string;
    }[];
    default_langcode: {
      value: boolean;
    }[];
    field_address: {
      administrative_area: string;
      country_code: string;
      dependent_locality: null | string;
      langcode: null | string;
      locality: string;
      postal_code: string;
    }[];
    field_asset_type: {
      target_id: number;
      target_type: string;
      target_uuid: string;
      url: string;
    }[];
    field_location: {
      bottom: number;
      geo_type: string;
      geohash: string;
      lat: number;
      latlon: string;
      left: number;
      lon: number;
      right: number;
      top: number;
      value: string;
    }[];
    field_photos: any[]; // You can specify the type for photos if needed
    langcode: {
      value: string;
    }[];
    nid: {
      value: number;
    }[];
    path: {
      alias: null | string;
      langcode: string;
      pid: null | string;
    }[];
    promote: {
      value: boolean;
    }[];
    revision_log: any[]; // You can specify the type for revision log if needed
    revision_timestamp: {
      format: string;
      value: string;
    }[];
    revision_translation_affected: {
      value: boolean;
    }[];
    revision_uid: {
      target_id: number;
      target_type: string;
      target_uuid: string;
      url: string;
    }[];
    status: {
      value: boolean;
    }[];
    sticky: {
      value: boolean;
    }[];
    title: {
      value: string;
    }[];
    type: {
      target_id: string;
      target_type: string;
      target_uuid: string;
    }[];
    uid: {
      target_id: number;
      target_type: string;
      target_uuid: string;
      url: string;
    }[];
    uuid: {
      value: string;
    }[];
    vid: {
      value: number;
    }[];
  };
  

  export type CreateRunRequest = {
    assetId: string,
    runName: string,
    category: string,
  }

  export type CreateRunResponse = {
    ['runid:']: string,
  }

  export type ImageUploadRequest = {
    assetId: string,
    runId: string,
    image: any,
    date: string,
    latitude: string,
    longitude: string,
  }

  export type ImageUploadResponse = {
    mediaid: string
  }
  

