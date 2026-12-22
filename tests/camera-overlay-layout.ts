/** Called in one browser task so a transient notice cannot expire between selection and measurement. */
export function snapshotCameraOverlays(arrow:Element){
  const box=(e:Element)=>{
    const {x,y,width,height}=e.getBoundingClientRect();
    return {x,y,width,height};
  };
  const doc=arrow.ownerDocument,view=doc.defaultView!;
  const overlays=Array.from(doc.querySelectorAll('.messages > p:not(:empty)')).flatMap(e=>{
    const rect=box(e);
    return rect.width>0&&rect.height>0&&view.getComputedStyle(e).visibility==='visible'
      ?[{id:e.id,...rect}]:[];
  });
  return {arrow:box(arrow),overlays};
}
