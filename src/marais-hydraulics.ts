/** Laboratory fluid balance. No wall-clock time, inventory bonus or UI integration. */
export const BASIN_FLOOR=-.35;
export const BASIN_RIM=.9;
export const BASIN_WIDTH=2.4;
export const BASIN_LENGTH=2;
export const RAMP_WIDTH=1.5;
export const RAMP_SLOPE=.25;
const area=BASIN_WIDTH*BASIN_LENGTH;
const rampFactor=RAMP_WIDTH/(2*RAMP_SLOPE);
export const MAX_DEPTH=.5;
export const basinVolume=(depth:number)=>Math.max(0,depth)*area+rampFactor*Math.max(0,depth)**2;
export const MAX_BASIN=basinVolume(MAX_DEPTH);
export const basinDepth=(volume:number)=>(Math.sqrt(area*area+4*rampFactor*Math.max(0,volume))-area)/(2*rampFactor);
export const MAX_DRIVE=6;
const TOTAL=MAX_BASIN+MAX_DRIVE;
const OUTLET_HEIGHT=1.1;
const DRIVE_BASE=1.4,DRIVE_AREA=3,MAX_WHEEL_RATE=.06,PUMP_RATE=.034,MANUAL_RATE=.021, EFFICIENCY=.5;
export type Hydraulics={basin:number;drive:number;outlet:number;installed:boolean;auto:boolean};
export const initialHydraulics=():Hydraulics=>({basin:MAX_BASIN,drive:MAX_DRIVE,outlet:0,installed:false,auto:false});
export function pumpCapacity(s:Hydraulics){
  const head=DRIVE_BASE+s.drive/DRIVE_AREA;
  const lift=OUTLET_HEIGHT-(BASIN_FLOOR+basinDepth(s.basin));
  const driveRate=s.drive>0?MAX_WHEEL_RATE*Math.sqrt(head/(DRIVE_BASE+MAX_DRIVE/DRIVE_AREA)):0;
  const pumpRate=Math.min(PUMP_RATE,driveRate*head*EFFICIENCY/lift);
  return {head,lift,driveRate,pumpRate,efficiency:EFFICIENCY};
}
function withFlow(s:Hydraulics,moved:number,used:number):Hydraulics{
  if(moved<=0&&used<=0)return s;
  const basin=Math.max(0,s.basin-moved),drive=Math.max(0,s.drive-used);
  return {...s,basin,drive,outlet:TOTAL-basin-drive,auto:s.auto&&basin>0&&drive>0};
}
/** A single mechanism: either hand crank at the station or automatic wheel, never both. */
export function stepHydraulics(s:Hydraulics,dt:number,manualAtCrank:boolean):Hydraulics{
  if(!Number.isFinite(dt)||dt<=0)return s;
  dt=Math.min(.25,dt);
  if(s.auto){
    if(!s.installed||s.drive<=0||s.basin<=0)return {...s,auto:false};
    const c=pumpCapacity(s),energyWater=Math.min(s.drive,c.driveRate*dt);
    const moved=Math.min(s.basin,c.pumpRate*dt,energyWater*c.head*c.efficiency/c.lift);
    const used=Math.min(energyWater,moved*c.lift/(c.head*c.efficiency));
    return withFlow(s,moved,used);
  }
  return manualAtCrank&&s.basin>0?withFlow(s,Math.min(s.basin,MANUAL_RATE*dt),0):s;
}
export function validHydraulics(value:unknown):value is Hydraulics{
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const s=value as Record<string,unknown>;
  if(Object.keys(s).length!==5||typeof s.installed!=='boolean'||typeof s.auto!=='boolean')return false;
  const bounded=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
  if(!bounded(s.basin,MAX_BASIN)||!bounded(s.drive,MAX_DRIVE)||!bounded(s.outlet,TOTAL))return false;
  if(Math.abs(s.basin+s.drive+s.outlet-TOTAL)>1e-8||!s.installed&&s.drive!==MAX_DRIVE)return false;
  return !s.auto||(s.installed&&s.basin>0&&s.drive>0);
}
export function readHydraulics(value:unknown):Hydraulics|null{
  return validHydraulics(value)?{basin:value.basin,drive:value.drive,outlet:value.outlet,installed:value.installed,auto:value.auto}:null;
}
