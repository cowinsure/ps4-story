import type * as THREE from "three";

/**
 * PS1-style vertex snapping: every vertex lands on a coarse screen grid, so edges wobble and step the way
 * they did on 1990s hardware. Pass it as a material's onBeforeCompile.
 */
export function ps1Snap(columns = 320, rows = 240) {
  return (shader: THREE.WebGLProgramParametersWithUniforms) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
      vec2 ps1Grid = vec2(${columns.toFixed(1)}, ${rows.toFixed(1)}) * 0.5;
      gl_Position.xy = floor(gl_Position.xy / gl_Position.w * ps1Grid + 0.5) / ps1Grid * gl_Position.w;`,
    );
  };
}
