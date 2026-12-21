import {newWorld} from '../../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession,type ClochesSession} from '../../src/cloches-session.ts';
export function trace233():ClochesSession{
 const world=newWorld(233),legacy=world.chart.docks.shoal.berth;
 world.dawn=world.shoalVisited=true;world.t=1050;world.region='shoal';
 world.nav={...legacy,version:1,mode:'sailing',heading:0,speed:0,lastDock:'shoal'};
 Object.assign(world.player,legacy,{a:0});
 // Exact captured player pose, from a real CDP joystick route approaching the eastern needle.
 const nav={version:1,mode:'sailing',lastDock:'home',x:117.5567616921119,z:54.64055470381727,heading:-.9114629934615746,speed:0} as const;
 return readClochesSession(saveClochesSession({...clochesSession(world),excursion:{nav,wind:'west'}}))!;
}
