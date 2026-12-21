#version 300 es
precision highp float;
precision highp sampler2D;

in vec2 texCoord;

uniform sampler2D waterTex;
uniform sampler2D previousAccumTex;
uniform float dtHours;
uniform vec3 decayFactors;

layout(location = 0) out vec4 nextAccum;

void main()
{
  vec4 water = texture(waterTex, texCoord);
  vec4 previous = texture(previousAccumTex, texCoord);

  float precip = max(water.b, 0.0);
  float dust = max(water.a, 0.0) * 0.15;
  float mass = precip + dust;

  float rateMmHr = 0.0;
  if (mass > 1e-9) {
    float dbz = clamp(45.0 + 10.0 * log(max(mass * 30.0, 1e-9)) / log(10.0), 0.0, 85.0);
    if (dbz >= 5.0) {
      float zLinear = pow(10.0, dbz / 10.0);
      rateMmHr = pow(max(zLinear / 200.0, 0.0), 1.0 / 1.6);
    }
  }

  float addition = rateMmHr * dtHours;
  nextAccum = vec4(
    previous.r * decayFactors.x + addition,
    previous.g * decayFactors.y + addition,
    previous.b * decayFactors.z + addition,
    0.0
  );
}
