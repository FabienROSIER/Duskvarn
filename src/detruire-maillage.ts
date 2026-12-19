import {BufferGeometry,Material,Mesh,Texture,type Object3D} from 'three';

export function releaseStaticModel(scene:Object3D){
  const textures=new Set<Texture>(), materials=new Set<Material>(), geometries=new Set<BufferGeometry>(), images=new Set<ImageBitmap>();
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return;
    geometries.add(o.geometry);
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      materials.add(m);
      for(const v of Object.values(m))if(v instanceof Texture)textures.add(v);
    }
  });
  for(const t of textures){
    if(typeof ImageBitmap!=='undefined'&&t.image instanceof ImageBitmap)images.add(t.image);
    t.dispose();
  }
  for(const im of images)im.close();
  for(const m of materials)m.dispose();
  for(const g of geometries)g.dispose();
}
