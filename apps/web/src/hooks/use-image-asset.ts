import {backendUrl} from '@/lib/fetch';
import {useQuery} from '@tanstack/react-query';
import type {ImageAssetOutput} from '@cabildo-abierto/api';
import {dataViewRequest} from '@/utils/react/data-view-request';
export function useImageAsset(fileId:string) {
    return useQuery({queryKey:['image-asset',fileId],enabled:!!fileId,
        queryFn:async({signal})=>{
            const asset=await dataViewRequest<ImageAssetOutput>('/images/files/'+encodeURIComponent(fileId),{signal});
            return {...asset,url:new URL(asset.url,new URL(backendUrl,window.location.origin)).href};
        },
        staleTime:600000,retry:false,refetchOnWindowFocus:false});
}
