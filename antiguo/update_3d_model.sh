#!/bin/bash
# Script para regenerar automáticamente el modelo 3D web optimizado (model_draco.glb)
# cada vez que modifiques Untitled.blend en Blender.

cd "$(dirname "$0")"

BLENDER_BIN="/Applications/Blender 2.app/Contents/MacOS/Blender"
if [ ! -f "$BLENDER_BIN" ]; then
  BLENDER_BIN="/Applications/Blender.app/Contents/MacOS/Blender"
fi

echo "Exportando Untitled.blend a modelo web optimizado..."
"$BLENDER_BIN" -b Untitled.blend --python-expr "
import bpy
bpy.ops.export_scene.gltf(
    filepath='model_draco.glb',
    export_format='GLB',
    use_selection=False,
    export_apply=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6
)
print('¡Modelo model_draco.glb actualizado con éxito!')
"
