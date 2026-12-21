#version 300 es
precision highp float;
precision highp sampler2D;

in vec2 texCoord;
in vec2 texCoordXpY0;
in vec2 texCoordX0Yp;

uniform sampler2D baseTex;

// These are the exact scalar fields written by the previous standalone passes.
// One shared set of velocity samples feeds both outputs.
layout(location = 0) out float curl;
layout(location = 1) out float divergence;

void main()
{
  vec4 cell = texture(baseTex, texCoord);
  vec4 cellXpY0 = texture(baseTex, texCoordXpY0);
  vec4 cellX0Yp = texture(baseTex, texCoordX0Yp);

  curl = cellX0Yp[0] - cell[0] - cellXpY0[1] + cell[1];
  divergence = cellXpY0[0] - cell[0] + cellX0Yp[1] - cell[1];
}
