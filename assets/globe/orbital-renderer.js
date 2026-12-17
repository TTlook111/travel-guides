import {
  WebGLRenderer, Scene, Camera, PlaneGeometry, RawShaderMaterial, Mesh, Texture, DataTexture,
  Vector2, Vector3, Vector4, RepeatWrapping, ClampToEdgeWrapping, LinearFilter,
  LinearMipmapLinearFilter, NoBlending
} from '../atlas/vendor/three.module.min.js';

// Retain the orthographic projection used by DOM markers and the great-circle path.
export function createOrbitalRenderer(canvas, image, vertexShader, fragmentShader) {
  const context = canvas.getContext('webgl2', {alpha:true, antialias:false, premultipliedAlpha:false});
  if (!context) return null;
  const renderer = new WebGLRenderer({canvas, context, alpha:true, premultipliedAlpha:false});
  const scene = new Scene();
  const camera = new Camera();
  const SLOTS = ['earth','detail','landmask','relief','night','clouds'];
  // Each sampler starts on a 1x1 placeholder so a layer that never arrives stays at weight zero.
  const blank = () => {
    const texture = new DataTexture(new Uint8Array([0,0,0,255]), 1, 1);
    texture.needsUpdate = true;
    return texture;
  };
  const uniforms = {
    radius:{value:1}, extent:{value:new Vector2()},
    east:{value:new Vector3()}, north:{value:new Vector3()}, front:{value:new Vector3()},
    sunDir:{value:new Vector3()}, reliefTexel:{value:new Vector2(1/2048,1/1024)}, layer:{value:new Vector4()},
    pixelScale:{value:0.001}, detailMix:{value:0}, cloudShift:{value:0}
  };
  for (const slot of SLOTS) uniforms[slot] = {value: blank()};
  const material = new RawShaderMaterial({
    vertexShader:vertexShader.replace('attribute vec2 position', 'attribute vec3 position')
      .replace('vec4(position,','vec4(position.xy,').replace('uv=position*','uv=position.xy*'),
    fragmentShader, uniforms, depthTest:false, depthWrite:false, blending:NoBlending, transparent:true
  });
  const screen = new Mesh(new PlaneGeometry(2,2), material);
  screen.frustumCulled = false;
  scene.add(screen);
  renderer.setClearColor(0,0);
  function upload(source, slot='earth') {
    if (!source.naturalWidth || source.naturalWidth > renderer.capabilities.maxTextureSize) return false;
    const texture = new Texture(source);
    texture.flipY = false;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = ClampToEdgeWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    const previous = uniforms[slot].value;
    uniforms[slot].value = texture;
    previous?.dispose();
    return true;
  }
  function release(slot) {
    const previous = uniforms[slot].value;
    uniforms[slot].value = blank();
    previous?.dispose();
  }
  if (!upload(image,'earth')) return null;
  return {
    maxTextureSize:renderer.capabilities.maxTextureSize,
    upload,
    release,
    resize:(w,h)=>renderer.setSize(w,h,false),
    paint(axes,radius,width,height,state) {
      for (const key of ['east','north','front']) uniforms[key].value.fromArray(axes[key]);
      uniforms.radius.value = radius;
      uniforms.extent.value.set(width,height);
      uniforms.sunDir.value.fromArray(state.sunDir);
      uniforms.pixelScale.value = state.pixelScale;
      uniforms.detailMix.value = state.detailMix;
      uniforms.cloudShift.value = state.cloudShift;
      uniforms.reliefTexel.value.set(state.reliefTexel[0],state.reliefTexel[1]);
      uniforms.layer.value.set(state.layer[0],state.layer[1],state.layer[2],state.layer[3]);
      renderer.render(scene,camera);
    }
  };
}
