"""Build the same art manifest in Blender. Blender 4.x, run with --background.
Usage: blender --background --python environment/build_blender.py -- temple.json output.blend output.glb
"""
import bpy, json, math, sys
from mathutils import Vector
from pathlib import Path
def rgb(value):
    def lin(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    s=value.lstrip("#")
    return tuple(lin(int(s[i:i+2],16)/255) for i in (0,2,4))+(1,)
def xyz(p): return (p[0],-p[2],p[1])
def build(data):
    if data["schemaVersion"]!=1: raise ValueError("Unsupported environment manifest")
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    mats={}
    for name,v in data["materials"].items():
        m=bpy.data.materials.new(name);m.diffuse_color=rgb(v["color"]);m.use_nodes=True
        bs=m.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value=m.diffuse_color
        bs.inputs["Roughness"].default_value=v.get("roughness",.9)
        bs.inputs["Metallic"].default_value=v.get("metalness",0)
        if "emissive" in v:
            bs.inputs["Emission Color"].default_value=rgb(v["emissive"])
            bs.inputs["Emission Strength"].default_value=v.get("emissiveIntensity",0)
        mats[name]=m
    collections={}; prototypes={}
    for o in data["objects"]:
        kit=o["kit"];shape=o["shape"];mat=o["material"];sx,sy,sz=o["size"]
        if kit not in collections:
            col=bpy.data.collections.new(kit);bpy.context.scene.collection.children.link(col);collections[kit]=col
        col=collections[kit]
        # Reuse primitive mesh data per material; rings have unique dimensions.
        key=(shape,mat) if shape!="ring" else (shape,mat,sx,sy)
        if key not in prototypes:
            if shape=="box": bpy.ops.mesh.primitive_cube_add(size=1)
            elif shape=="column": bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.5,depth=1)
            elif shape=="cone": bpy.ops.mesh.primitive_cone_add(vertices=5,radius1=.5,depth=1)
            elif shape=="rock": bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5)
            elif shape=="ring": bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=5,major_radius=sx,minor_radius=sy)
            else: raise ValueError(shape)
            obj=bpy.context.object;obj.data.materials.append(mats[mat]);prototypes[key]=obj.data
            for old in list(obj.users_collection): old.objects.unlink(obj)
            col.objects.link(obj)
        else:
            obj=bpy.data.objects.new(o["id"],prototypes[key]);col.objects.link(obj)
        obj.name=o["id"];obj.location=xyz(o["position"]);obj["role"]=o["role"];obj["kit"]=kit
        if shape=="ring":
            obj.rotation_euler=(0,math.pi/2,0) if o["axis"]=="x" else (0,0,0)
        else:
            obj.scale=(sx,sz,sy);obj.rotation_euler[2]=o["yaw"]
    # Lighting and camera are editor conveniences; GLB excludes both.
    world=bpy.context.scene.world or bpy.data.worlds.new("Temple sky")
    bpy.context.scene.world=world;world.use_nodes=True
    world.node_tree.nodes.get("Background").inputs[0].default_value=(.12,.2,.19,1)
    world.node_tree.nodes.get("Background").inputs[1].default_value=.7
    bpy.ops.object.light_add(type='AREA',location=(-9,-8,17));light=bpy.context.object
    light.data.energy=2200;light.data.shape='DISK';light.data.size=12
    light.rotation_euler=(Vector((5,0,0))-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(-15,-17,12));cam=bpy.context.object
    cam.rotation_euler=(Vector((5,0,1))-cam.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.camera=cam
if __name__=="__main__":
    args=sys.argv[sys.argv.index("--")+1:]
    if len(args)!=3: raise SystemExit("Expected manifest.json output.blend output.glb")
    data=json.loads(Path(args[0]).read_text());build(data)
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(args[1]).resolve()))
    bpy.ops.export_scene.gltf(filepath=str(Path(args[2]).resolve()),export_format='GLB',export_cameras=False,export_lights=False)
