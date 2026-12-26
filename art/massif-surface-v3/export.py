"""Reproducible linear RG extraction from the Blender-authored non-color PNG."""
from PIL import Image
import numpy as np,base64,hashlib,textwrap,pathlib
root=pathlib.Path(__file__).resolve().parent
p=root/'surface-rg.png'
rgba=np.array(Image.open(p).convert('RGBA'))
assert rgba.shape==(512,512,4)
raw=np.ascontiguousarray(rgba[::-1,:,:2]).tobytes()
out=root.parent.parent/'src'/'massif-surface-baked.ts'
with out.open('w') as f:
 f.write('/** Generated from editable Blender surface-rg.png; actual 512² RG bytes, lower UV row first. */\nexport const MASSIF_SURFACE_SIZE=512;\nexport const MASSIF_SURFACE_SHA="'+hashlib.sha256(raw).hexdigest()+'";\nexport const MASSIF_SURFACE_PNG_SHA="'+hashlib.sha256(p.read_bytes()).hexdigest()+'";\nexport const MASSIF_SURFACE_BASE64=[\n')
 for line in textwrap.wrap(base64.b64encode(raw).decode(),1000):f.write('"'+line+'",\n')
 f.write("].join('');\n")
