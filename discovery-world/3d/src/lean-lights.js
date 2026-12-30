// (start-up) THE LAMPS IN THE SHADERS, WRITTEN ONCE. The house and the underground share a pool of three lamps; everywhere else
// they are switched off, but three.js writes the whole lighting sum out once per lamp into every shader and works it out for
// every point of the picture, lit or not. Here it is written once, in a loop, and skipped for a lamp that is off. The
// picture is the same (a lamp that is off adds nothing); each shader is shorter, so the graphics driver is done with it sooner, and
// outdoors every point of the picture costs two lights instead of five.
// `?fatlights`, for measuring: three's own version.
import { ShaderChunk } from 'three';
export function leanLights(chunk) {
  const from = chunk.indexOf('#pragma unroll_loop_start'), end = '#pragma unroll_loop_end', to = chunk.indexOf(end, from) + end.length, part = chunk.slice(from, to);
  if (from < 0 || to < from || !part.includes('NUM_POINT_LIGHTS') || !part.includes('getPointLightInfo') || !part.includes('RE_Direct(')) return chunk; // (another three.js: leave it alone)
  return chunk.slice(0, from) + `for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		if ( directLight.visible ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}` + chunk.slice(to);
}
if (!/[?&]fatlights/.test(globalThis.location?.search || '')) ShaderChunk.lights_fragment_begin = leanLights(ShaderChunk.lights_fragment_begin);
