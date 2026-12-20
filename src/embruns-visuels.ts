import {waterExposure,type NavigationMap,type Weather} from './navigation.ts';

export const REEF_FOAM_SIZE=64;
const fullWeather:Weather={storm:1,wind:1};

/** R = exposition normalisée de la simulation ; G = raccord au motif marin existant. */
export function makeReefFoamField(chart:NavigationMap){
  const {center,alongRadius,acrossRadius}=chart.reef;
  const alongMin=-alongRadius-25,alongSpan=-2*alongMin;
  const crossMin=-acrossRadius-12,crossSpan=2*acrossRadius+37;
  const data=new Uint8Array(REEF_FOAM_SIZE**2*4);
  for(let y=0;y<REEF_FOAM_SIZE;y++)for(let x=0;x<REEF_FOAM_SIZE;x++){
    const u=(x+.5)/REEF_FOAM_SIZE,v=(y+.5)/REEF_FOAM_SIZE;
    const along=alongMin+u*alongSpan,cross=crossMin+v*crossSpan;
    const distance=Math.min(u*alongSpan,(1-u)*alongSpan,v*crossSpan,(1-v)*crossSpan);
    const edge=Math.max(0,Math.min(1,(distance-.7)/5.5));
    const p={x:center.x+chart.forward.x*along+chart.side.x*cross,z:center.z+chart.forward.z*along+chart.side.z*cross};
    const i=4*(y*REEF_FOAM_SIZE+x);
    data[i]=Math.round(255*waterExposure(chart,p,fullWeather));
    data[i+1]=Math.round(255*edge*edge*(3-2*edge));
    data[i+3]=255;
  }
  return {data,alongMin,alongSpan,crossMin,crossSpan};
}
