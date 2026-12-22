import type {NavigationMap,NavigationPorts,NavigationState,NavPoint,IslandId} from '../../src/navigation.ts';
export type AdviceContext={map:NavigationMap;ports:NavigationPorts;id:IslandId;branches?:ReadonlyArray<{id:string;points:ReadonlyArray<NavPoint>}>};
type Relative={front:number;right:number;longitudinal:'ahead'|'behind'|'abeam';side:'right'|'left'|'center';bowTurn:'either'|'right'|'left'|'none';bearing:number};
type Approach={status:'approach';canDock:false;target:NavPoint;gap:number;brake:'none'|'prepare'|'now';stop:number;entry:number|null;movingAway:boolean;sideOffset:number;axisSide:'right'|'left'|'center';axisAhead:number;courseError:number;movement:'stopped'|'reverse'|'forward';relative:Relative;suggestion:'brake'|'moving-away'|'approach'|'align'};
type Other={status:'none'|'invalid'|'dock'|'other-dock'|'remote'|'unavailable'|'blocked';canDock:boolean;brake:'none';target:null;gap?:number;nativeDock?:IslandId;alternatives?:ReadonlyArray<{id:string;waypoint:NavPoint;via:ReadonlyArray<NavPoint>;length:number;relative:Relative}>};
export function advisory(f:AdviceContext,state:NavigationState,known?:boolean):Approach|Other;
export function segment(f:AdviceContext,state:NavigationState,a:NavPoint,b:NavPoint):boolean;
