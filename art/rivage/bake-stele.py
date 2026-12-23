"""Copy the exact authored GLB accessor bytes for synchronous use, never generate geometry."""
from pathlib import Path
import base64, hashlib, json, struct
root = Path(__file__).resolve().parents[2]
raw = (root / 'src/assets/rivage.glb').read_bytes()
assert raw[:4] == b'glTF'
length, kind = struct.unpack_from('<II', raw, 12)
assert kind == 0x4E4F534A
j = json.loads(raw[20:20+length])
blob = raw[28+length:]
node = next(n for n in j['nodes'] if n.get('name') == 'stele')
assert set(node) == {'mesh','name'}, node
primitive, = j['meshes'][node['mesh']]['primitives']
fields = {**primitive['attributes'], 'INDEX': primitive['indices']}
expected = {'POSITION': (5126, 'VEC3', 1318, False, 12), 'NORMAL': (5126, 'VEC3', 1318, False, 12), 'COLOR_0': (5123, 'VEC4', 1318, True, 8), 'INDEX': (5123, 'SCALAR', 2040, False, 2)}
assert set(fields) == set(expected)
result = {}
for key, idx in fields.items():
    a = j['accessors'][idx]; v = j['bufferViews'][a['bufferView']]
    typ, shape, count, norm, size = expected[key]
    assert (a['componentType'], a['type'], a['count'], a.get('normalized', False)) == (typ, shape, count, norm), key
    assert 'sparse' not in a and v.get('byteStride', size) == size and v['buffer'] == 0
    offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    assert a.get('byteOffset', 0) + count*size <= v['byteLength']
    result[key] = base64.b64encode(blob[offset:offset+count*size]).decode('ascii')
out = '// Copie binaire exacte des accessors stele du vrai Rivage.glb; art/rivage/bake-stele.py.\n// SHA256 GLB: ' + hashlib.sha256(raw).hexdigest() + '\nexport const steleBaked = ' + json.dumps(result, indent=2) + ' as const;\n'
(root / 'src/stele-baked-data.ts').write_text(out, encoding='utf8')
