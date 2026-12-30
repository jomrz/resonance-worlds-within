"""Pack the two reviewed Khronos lighting props from a local source cache."""
import json
import struct
import subprocess
import sys
from pathlib import Path

cache, output = map(Path, sys.argv[1:])
model = {"asset": {"version": "2.0", "copyright": "Eric Chadwick, © 2021 Wayfair, CC BY 4.0. Adapted for Resonance. See credits.html."},
         "scene": 0, "scenes": [{"nodes": []}]}
for key in ("nodes", "meshes", "materials", "accessors", "bufferViews"):
    model[key] = []
binary = bytearray()

def add(key, value):
    model[key].append(value)
    return len(model[key]) - 1

def view(data):
    index = add("bufferViews", {"buffer": 0, "byteOffset": len(binary), "byteLength": len(data)})
    binary.extend(data)
    binary.extend(bytes(-len(binary) % 4))
    return index

texture = subprocess.check_output(["convert", str(cache / "StainedGlassLamp_glass_emissive.png"),
                                   "-resize", "512x512>", "-strip", "-quality", "85", "jpg:-"])
model["images"] = [{"bufferView": view(texture), "mimeType": "image/jpeg"}]
model["textures"] = [{"source": 0}]

def material(name, color, metal, roughness, **extra):
    return add("materials", {"name": name, "pbrMetallicRoughness": {
        "baseColorFactor": color, "metallicFactor": metal, "roughnessFactor": roughness}, **extra})

bronze = material("Bronze", [.24, .13, .06, 1], .45, .53)
shade = material("Stained glass", [.27, .14, .06, 1], .05, .51,
                 emissiveTexture={"index": 0}, emissiveFactor=[1, .91, .73], doubleSided=True)
wax = material("Wax", [.83, .72, .5, 1], 0, .8)
glass = material("Hurricane glass", [.63, .76, .67, .19], .08, .18, alphaMode="BLEND", doubleSided=True)

for name, group, parts in [("StainedGlassLamp", "Lamp", [(4, bronze), (5, bronze), (7, shade)]),
                          ("GlassHurricaneCandleHolder", "Candle", [(0, wax), (1, glass)])]:
    source = json.loads((cache / f"{name}.gltf").read_text())
    geometry = (cache / f"{name}.bin").read_bytes()
    assert len(geometry) == source["buffers"][0]["byteLength"]
    children = []
    for node_index, mat in parts:
        node = source["nodes"][node_index]
        primitive = source["meshes"][node["mesh"]]["primitives"][0]

        def copy(index):
            accessor = source["accessors"][index].copy()
            layout = source["bufferViews"][accessor["bufferView"]]
            size = {5123: 2, 5125: 4, 5126: 4}[accessor["componentType"]]
            size *= {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[accessor["type"]]
            start = layout.get("byteOffset", 0) + accessor.pop("byteOffset", 0)
            stride = layout.get("byteStride", size)
            payload = b"".join(geometry[i:i+size] for i in range(start, start + accessor["count"] * stride, stride))
            assert len(payload) == size * accessor["count"]
            accessor["bufferView"] = view(payload)
            return add("accessors", accessor)

        attributes = {key: copy(index) for key, index in primitive["attributes"].items()
                      if key in ("POSITION", "NORMAL") or key == "TEXCOORD_0" and mat == shade}
        mesh = add("meshes", {"primitives": [{"attributes": attributes, "material": mat,
                                             "indices": copy(primitive["indices"])}]})
        children.append(add("nodes", {**node, "mesh": mesh}))
    model["scenes"][0]["nodes"].append(add("nodes", {"name": group, "children": children}))

model["buffers"] = [{"byteLength": len(binary)}]
payload = json.dumps(model, separators=(",", ":")).encode()
payload += b" " * (-len(payload) % 4)
archive = struct.pack("<5I", 0x46546C67, 2, 28 + len(payload) + len(binary), len(payload), 0x4E4F534A)
archive += payload + struct.pack("<2I", len(binary), 0x004E4942) + binary
assert len(archive) <= 1_000_000
output.write_bytes(archive)
print(f"{len(archive):,} bytes")
