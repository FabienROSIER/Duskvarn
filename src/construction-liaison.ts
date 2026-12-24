import type {Build} from './world.ts';
import {ajustable} from './jonctions.ts';

/** Each family retains its own free/linked choice; chalk is a temporary override. */
export function toggleLiaison(kind:Build|null,explicit:boolean,walls:boolean,furniture:boolean){
  if(explicit){
    explicit=false;
    if(kind&&ajustable(kind))furniture=true;else walls=true;
  }
  else if(kind&&ajustable(kind))furniture=!furniture;
  else walls=!walls;
  return {explicit,walls,furniture};
}
