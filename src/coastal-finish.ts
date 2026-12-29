import * as T from 'three';

// Internal scene resolution follows measured presentation time, not the user
// agent, test environment, pointer type, or game state. Keep the canvas and
// all UI/picking coordinates at their existing native dimensions.
export function createCoastalRenderBudget(){
  const budgets=[180000,320000,720000,4200000] as const;
  let tier=1,last:number|undefined,slow=0,fast=0,recovery=120;
  return {
    pixels:()=>budgets[tier]!,
    sample(now:number){
      if(!Number.isFinite(now))return;
      const dt=last===undefined?0:now-last;last=now;
      // A suspended tab is not a slow rendered frame.
      if(dt<=0||dt>2000){slow=0;fast=0;return;}
      if(dt>45){slow+=2;fast=0;}
      else{slow=Math.max(0,slow-1);fast=dt<=22?fast+1:0;}
      if(slow>=8&&tier>0){tier--;slow=fast=0;recovery=600;}
      else if(fast>=recovery&&tier<budgets.length-1){tier++;slow=fast=0;recovery=120;}
    },
    dimensions(w:number,h:number){
      const scale=Math.min(1,Math.sqrt(budgets[tier]!/(w*h)));
      return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))};
    }
  };
}

// Keep depth from the same draw as the visible scene. DOM controls stay unfiltered.
export function coastalFinish(renderer:T.WebGLRenderer){
  const size=new T.Vector2(), sourceSize=new T.Vector2(), weather=new T.Vector3();
  const budget=createCoastalRenderBudget();
  const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const depth=new T.DepthTexture(1,1);
  const sceneBuffer=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:depth
  });
  const frame={value:sceneBuffer.texture};
  const inkScale={value:new T.Vector3()};
  // Three leaves offscreen targets linear. Match the canvas tone curve
  // before applying the existing display-space grade and bloom.
  const display=`
    #include <tonemapping_pars_fragment>
    vec3 displayAt(vec2 p){
      vec3 rgb=NeutralToneMapping(texture2D(frame,p).rgb);
      return sRGBTransferOETF(vec4(rgb,1.)).rgb;
    }`;
  const camera=new T.Camera();
  const target=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const bright=target(), scratch=target();
  const axis=new T.Vector2();
  const common={
    depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false,
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
  };
  // Extract before blurring so the dark backdrop cannot erase small flames.
  const extract=new T.ShaderMaterial({
    ...common,uniforms:{frame,size:{value:sourceSize},weather:{value:weather}},
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D frame;
      ${display}
      uniform vec2 size;
      uniform vec3 weather;
      vec3 highlight(vec2 p){
        vec3 c=displayAt(p);
        float y=dot(c,vec3(.213,.715,.072));
        float peak=max(c.r,max(c.g,c.b));
        float energy=mix(y,peak,.34+.21*weather.x);
        return c*smoothstep(.57-.09*weather.x,.89,energy);
      }
      void main(){
        vec2 d=1./size;
        gl_FragColor=vec4(.25*(highlight(vUv+d)+highlight(vUv-d)
          +highlight(vUv+vec2(d.x,-d.y))+highlight(vUv+vec2(-d.x,d.y))),1.);
      }`
  });
  const source={value:bright.texture};
  // Nine Gaussian weights packed into five bilinear reads per axis.
  const blur=new T.ShaderMaterial({
    ...common,uniforms:{source,axis:{value:axis}},
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D source;
      uniform vec2 axis;
      vec3 pairAt(float r){
        return texture2D(source,vUv+axis*r).rgb+texture2D(source,vUv-axis*r).rgb;
      }
      void main(){
        vec3 c=texture2D(source,vUv).rgb*.227027;
        gl_FragColor=vec4(c+pairAt(1.384615)*.316216+pairAt(3.230769)*.070270,1.);
      }`
  });
  const material=new T.ShaderMaterial({
    ...common,uniforms:{frame,inkScale,depthMap:{value:depth},bloom:{value:bright.texture},weather:{value:weather},size:{value:size}},
    fragmentShader:`
      uniform sampler2D frame,bloom,depthMap;
      uniform vec3 inkScale;
      ${display}
      // Orthographic depth is linear. Opposite samples cancel the slope
      // of flat faces, so paths, painted details and cast shadows stay clean.
      float crease(vec2 uv,vec2 offset,float z){
        float a=texture2D(depthMap,uv+offset).r-z;
        float b=texture2D(depthMap,uv-offset).r-z;
        return abs(a+b)*inkScale.z;
      }
      float ink(vec2 uv){
        float z=texture2D(depthMap,uv).r;
        vec2 r=inkScale.xy;
        float e=max(crease(uv,vec2(r.x,0.),z),crease(uv,vec2(0.,r.y),z));
        e=max(e,max(crease(uv,r*.707,z),crease(uv,vec2(r.x,-r.y)*.707,z)));
        return smoothstep(.14,.43,e);
      }
      uniform vec2 size;
      uniform vec3 weather;
      float luma(vec3 c){return dot(c,vec3(.213,.715,.072));}
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        vec3 original=displayAt(uv);
        vec3 c=original;
        float y=luma(c);
        float night=weather.x, storm=weather.y, amber=weather.z*(1.-storm);
        // Keep the black point readable in shelter. Cool shaded foliage and
        // reserve amber for the lit faces rather than tinting the entire island.
        float shade=1.-smoothstep(.15,.55,y);
        c+=vec3(-.043,.013,.072)*shade*(1.-.7*night);
        c+=vec3(.051,.019,-.012)*smoothstep(.4,.8,y)*amber;
        c+=(c-y)*(.11-.15*storm);
        c+=.38*(y-.38)*y*(1.-y)*(1.-night);
        // Round only luminance, with soft transitions and continuous chroma.
        // Fade the effect on silhouettes, deep shadows and very bright foam.
        float band=y*12.;
        float edge=fwidth(band);
        float stepped=floor(band)+smoothstep(.32,.68,fract(band));
        float mid=smoothstep(.07,.24,y)*(1.-smoothstep(.68,.92,y));
        c+=(stepped-band)*(.46/12.)*mid*(1.-smoothstep(.18,.85,edge));
        // Bright diffuse surfaces (snow, pale stone, foam) keep the authored
        // continuous color and fine grain rather than being posterized or
        // washed out by their own bloom. Dark surroundings still receive glow.
        float diffuseGrade=1.-smoothstep(.40,.68,y);
        c=mix(original,c,diffuseGrade);
        vec3 haze=texture2D(bloom,uv).rgb;
        vec3 light=haze*(.64+.34*night);
        c+=light*(1.-clamp(c,0.,1.))*diffuseGrade;
        vec2 v=uv-.5;
        c*=1.-.145*smoothstep(.045,.5,dot(v,v))*diffuseGrade;
        gl_FragColor=vec4(mix(c,vec3(.012,.014,.019),ink(uv)*.98),1.);
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;
  function pass(shader:T.ShaderMaterial,out:T.WebGLRenderTarget|null){
    quad.material=shader;
    renderer.setRenderTarget(out);
    renderer.render(quad,camera);
  }
  return {
    weather,
    draw(stage:T.Scene,lens:T.OrthographicCamera){
      renderer.getDrawingBufferSize(size);
      const {x:w,y:h}=size;
      if(!w||!h||renderer.getContext().isContextLost())return;
      if(w*h>4200000){
        sceneBuffer.setSize(1,1);renderer.render(stage,lens);return;
      }
      const screen=renderer.getRenderTarget();
      // The composited scene must keep a single-sample color/depth target.
      // Resolving full-frame MSAA before four post-process passes is too costly
      // on modest GPUs; preserve the depth contours and all lighting passes.
      sceneBuffer.samples=0;
      budget.sample(performance.now());
      const {width:sw,height:sh}=budget.dimensions(w,h);
      sceneBuffer.setSize(sw,sh);sourceSize.set(sw,sh);
      const radius=renderer.getPixelRatio()*(w<600?1.22:1.75);
      inkScale.value.set(Math.max(radius/w,1/sw),Math.max(radius/h,1/sh),lens.far-lens.near);
      try{
        renderer.setRenderTarget(sceneBuffer);
        renderer.render(stage,lens);
      }finally{renderer.setRenderTarget(screen);}
      const bw=Math.ceil(sw/4),bh=Math.ceil(sh/4);
      bright.setSize(bw,bh);scratch.setSize(bw,bh);

      const reset=renderer.info.autoReset, clear=renderer.autoClear;
      renderer.info.autoReset=false;renderer.autoClear=false;
      try{
        pass(extract,bright);
        source.value=bright.texture;axis.set(1/bw,0);
        pass(blur,scratch);
        source.value=scratch.texture;axis.set(0,1/bh);
        pass(blur,bright);
        pass(material,screen);
      }finally{
        renderer.setRenderTarget(screen);
        renderer.info.autoReset=reset;renderer.autoClear=clear;
      }
    },
    dispose(){
      sceneBuffer.dispose();bright.dispose();scratch.dispose();
      extract.dispose();blur.dispose();material.dispose();quad.geometry.dispose();
    }
  };
}
