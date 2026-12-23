"""Copy the exact authored Rivage GLB winch/sail/cargo accessor bytes, no mesh generation."""
from pathlib import Path
import base64, hashlib, json, struct
root = Path(__file__).resolve().parents[2]
raw = (root / 'src/assets/rivage.glb').read_bytes()
assert raw[:4] == b'glTF'
length, kind = struct.unpack_from('<II', raw, 12)
assert kind == 0x4E4F534A
j = json.loads(raw[20:20+length]); blob = raw[28+length:]
result = {}
for name, vertices, indices in [('winch',2406,4014),('sail',2646,3984),('cargo',912,1464)]:
    node = next(n for n in j['nodes'] if n.get('name') == name)
    assert set(node) == {'mesh','name'}, node
    primitive, = j['meshes'][node['mesh']]['primitives']
    fields = {**primitive['attributes'], 'INDEX': primitive['indices']}
    expected = {'POSITION': (5126, 'VEC3', vertices, False, 12), 'NORMAL': (5126, 'VEC3', vertices, False, 12), 'COLOR_0': (5123, 'VEC4', vertices, True, 8), 'INDEX': (5123, 'SCALAR', indices, False, 2)}
    assert set(fields) == set(expected)
    selected = {}
    for key, idx in fields.items():
        a = j['accessors'][idx]; v = j['bufferViews'][a['bufferView']]
        typ, shape, count, norm, size = expected[key]
        assert (a['componentType'], a['type'], a['count'], a.get('normalized', False)) == (typ, shape, count, norm), (name, key)
        assert 'sparse' not in a and v.get('byteStride', size) == size and v['buffer'] == 0
        offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        assert a.get('byteOffset', 0) + count*size <= v['byteLength']
        selected[key] = base64.b64encode(blob[offset:offset+count*size]).decode('ascii')
    result[name] = selected
out = '// Copie binaire exacte des accessors winch/sail/cargo du vrai Rivage.glb; art/rivage/bake-treuil.py.\n// SHA256 GLB: ' + hashlib.sha256(raw).hexdigest() + '\nexport const winchBaked = ' + json.dumps(result, indent=2) + ' as const;\n'
(root / 'src/treuil-rivage-baked-data.ts').write_text(out, encoding='utf8')
