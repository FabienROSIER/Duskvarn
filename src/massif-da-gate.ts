/** New Massif Blender assets are required before entering or advancing this laboratory. */
export type AssetGateState='loading'|'ready'|'missing';
export type MassifDAStatus={sled:string;rider:string;landmarks:{refuge:string;marker:string};dentLandmarks:{refuge:string;marker:string}};
export function massifAssetState(status:MassifDAStatus|null,settled:boolean):AssetGateState{if(!settled)return 'loading';return status&&[status.sled,status.rider,status.landmarks.refuge,status.landmarks.marker,status.dentLandmarks.refuge,status.dentLandmarks.marker].every(x=>x==='blender')?'ready':'missing';}
