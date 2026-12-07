import {
  WebGLRenderer, Scene, Camera, PlaneGeometry, RawShaderMaterial, Mesh, Texture,
  Vector2, Vector3, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, NoBlending
} from '../atlas/vendor/three.module.min.js';

// Retain the orthographic projection used by DOM markers and the great-circle path.
export function createOrbitalRenderer(canvas, image, vertexShader, fragmentShader) {
  const context = canvas.getContext('webgl2', {alpha:true, antialias:false, premultipliedAlpha:false});
  if (!context) return null;
  const renderer = new WebGLRenderer({canvas, context, alpha:true, premultipliedAlpha:false});
  const scene = new Scene();
  const camera = new Camera();
  const uniforms = {
    earth:{value:null}, radius:{value:1}, extent:{value:new Vector2()},
    east:{value:new Vector3()}, north:{value:new Vector3()}, front:{value:new Vector3()}
  };
  const material = new RawShaderMaterial({
    vertexShader:vertexShader.replace('attribute vec2 position', 'attribute vec3 position')
      .replace('vec4(position,','vec4(position.xy,').replace('uv=position*','uv=position.xy*'),
    fragmentShader, uniforms, depthTest:false, depthWrite:false, blending:NoBlending, transparent:true
  });
  const screen = new Mesh(new PlaneGeometry(2,2), material);
  screen.frustumCulled = false;
  scene.add(screen);
  renderer.setClearColor(0,0);
  function upload(source) {
    if (!source.naturalWidth || source.naturalWidth > renderer.capabilities.maxTextureSize) return false;
    const texture = new Texture(source);
    texture.flipY = false;
    texture.wrapS = RepeatWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    const previous = uniforms.earth.value;
    uniforms.earth.value = texture;
    previous?.dispose();
    return true;
  }
  if (!upload(image)) return null;
  return {
    maxTextureSize:renderer.capabilities.maxTextureSize,
    upload,
    resize:(w,h)=>renderer.setSize(w,h,false),
    paint(axes,radius,width,height) {
      for (const key of ['east','north','front']) uniforms[key].value.fromArray(axes[key]);
      uniforms.radius.value = radius;
      uniforms.extent.value.set(width,height);
      renderer.render(scene,camera);
    }
  };
}
