import { LIQUID_MATERIAL } from './contracts'

/**
 * Sources de référence du matériau. Le ciblage primaire nullable est explicite ;
 * les équations optiques historiques restent inchangées. Les hash SHA-256
 * vérifient l'intégrité des sources, pas une baseline de rendu.
 */
export const VERTEX_SHADER_SOURCE = `#version 300 es
in vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`

/* Le corps commun ci-dessous est la recette unique du verre. La sortie
   Overlay est dérivée de cette même source et ne remplace que la composition
   alpha/transmission, jamais SDF, rim, bevel ou lumière. */
export const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 u_resolution;
uniform vec4 u_lenses[6];
uniform float u_lensRadii[6];
uniform int u_lensCount;
uniform float u_hasPrimary;
uniform int u_primaryIndex;
uniform float u_lensExteriorRims[6];
uniform vec2 u_cursor;
uniform float u_cursorActive;
uniform float u_lightTheme;
uniform float u_time;
uniform vec4 u_emitters[22];
uniform vec4 u_emitterBounds[22];
uniform vec4 u_emitterColors[22];
uniform int u_emitterCount;
uniform vec4 u_occluders[22];
uniform vec4 u_occluderBounds[22];
uniform int u_occluderCount;
uniform float u_receiverDepth;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

// Point animé à vitesse constante sur le véritable périmètre arrondi. Cette
// géométrie appartient au shader, donc le halo et le trait coloré ne peuvent
// pas se découper comme un dégradé CSS posé par-dessus le bouton.
vec2 roundedRectPath(float phase, vec2 halfSize, float radius) {
  float horizontal = 2.0 * (halfSize.x - radius);
  float vertical = 2.0 * (halfSize.y - radius);
  float quarterArc = 1.57079632679 * radius;
  float perimeter = 2.0 * horizontal + 2.0 * vertical + 4.0 * quarterArc;
  float travel = fract(phase) * perimeter;

  if (travel < horizontal) return vec2(-halfSize.x + radius + travel, halfSize.y);
  travel -= horizontal;
  if (travel < quarterArc) {
    float angle = 1.57079632679 - travel / radius;
    return vec2(halfSize.x - radius, halfSize.y - radius) + radius * vec2(cos(angle), sin(angle));
  }
  travel -= quarterArc;
  if (travel < vertical) return vec2(halfSize.x, halfSize.y - radius - travel);
  travel -= vertical;
  if (travel < quarterArc) {
    float angle = -travel / radius;
    return vec2(halfSize.x - radius, -halfSize.y + radius) + radius * vec2(cos(angle), sin(angle));
  }
  travel -= quarterArc;
  if (travel < horizontal) return vec2(halfSize.x - radius - travel, -halfSize.y);
  travel -= horizontal;
  if (travel < quarterArc) {
    float angle = -1.57079632679 - travel / radius;
    return vec2(-halfSize.x + radius, -halfSize.y + radius) + radius * vec2(cos(angle), sin(angle));
  }
  travel -= quarterArc;
  if (travel < vertical) return vec2(-halfSize.x, -halfSize.y + radius + travel);
  travel -= vertical;
  float angle = 3.14159265359 - travel / radius;
  return vec2(-halfSize.x + radius, halfSize.y - radius) + radius * vec2(cos(angle), sin(angle));
}

// La lumière d'un contenu coloré part de sa vraie forme arrondie, jamais de sa
// boîte rectangulaire. Sans cette distance signée, une carte de panoplie crée
// des plaques visibles dans les coins et dans l'espace entre deux cartes.
float roundedEmitterDistance(vec2 p, vec4 bounds, float radius) {
  vec2 halfSize = .5 * bounds.zw;
  float corner = min(max(radius, 0.0), min(halfSize.x, halfSize.y));
  return max(sdRoundBox(p - bounds.xy - halfSize, halfSize, corner), 0.0);
}

bool segmentIntersectsBox(vec2 start, vec2 end, vec2 minimum, vec2 maximum) {
  vec2 direction = end - start;
  float enter = 0.0;
  float exit = 1.0;

  if (abs(direction.x) < .0001) {
    if (start.x < minimum.x || start.x > maximum.x) return false;
  } else {
    float nearX = (minimum.x - start.x) / direction.x;
    float farX = (maximum.x - start.x) / direction.x;
    enter = max(enter, min(nearX, farX));
    exit = min(exit, max(nearX, farX));
  }

  if (abs(direction.y) < .0001) {
    if (start.y < minimum.y || start.y > maximum.y) return false;
  } else {
    float nearY = (minimum.y - start.y) / direction.y;
    float farY = (maximum.y - start.y) / direction.y;
    enter = max(enter, min(nearY, farY));
    exit = min(exit, max(nearY, farY));
  }

  return exit >= enter;
}

bool segmentIntersectsCircle(vec2 start, vec2 end, vec2 center, float radius) {
  vec2 direction = end - start;
  float lengthSquared = dot(direction, direction);
  float progress = lengthSquared < .0001 ? 0.0 : clamp(dot(center - start, direction) / lengthSquared, 0.0, 1.0);
  vec2 nearest = start + direction * progress;
  return dot(nearest - center, nearest - center) <= radius * radius;
}

/**
 * Intersection exacte par décomposition de la boîte arrondie : deux boîtes
 * centrales et ses quatre quarts de cercle. Les coins et le rayon font donc
 * partie du contrat physique, sans approximation métier dépendante d'un DOM.
 */
bool segmentIntersectsRoundedBox(vec2 start, vec2 end, vec4 bounds, float radius) {
  vec2 center = bounds.xy + .5 * bounds.zw;
  vec2 halfSize = .5 * bounds.zw;
  float corner = min(max(radius, 0.0), min(halfSize.x, halfSize.y));
  vec2 horizontalHalf = vec2(max(halfSize.x - corner, 0.0), halfSize.y);
  vec2 verticalHalf = vec2(halfSize.x, max(halfSize.y - corner, 0.0));

  if (segmentIntersectsBox(start, end, center - horizontalHalf, center + horizontalHalf)) return true;
  if (segmentIntersectsBox(start, end, center - verticalHalf, center + verticalHalf)) return true;

  vec2 cornerOffset = max(halfSize - vec2(corner), vec2(0.0));
  return segmentIntersectsCircle(start, end, center + vec2(cornerOffset.x, cornerOffset.y), corner)
    || segmentIntersectsCircle(start, end, center + vec2(cornerOffset.x, -cornerOffset.y), corner)
    || segmentIntersectsCircle(start, end, center + vec2(-cornerOffset.x, cornerOffset.y), corner)
    || segmentIntersectsCircle(start, end, center - cornerOffset, corner);
}

vec2 nearestPointOnRoundedBox(vec2 point, vec4 bounds, float radius) {
  vec2 center = bounds.xy + .5 * bounds.zw;
  vec2 halfSize = .5 * bounds.zw;
  float corner = min(max(radius, 0.0), min(halfSize.x, halfSize.y));
  vec2 coreHalf = max(halfSize - vec2(corner), vec2(0.0));
  vec2 local = point - center;
  vec2 corePoint = clamp(local, -coreHalf, coreHalf);
  vec2 radial = local - corePoint;
  float radialLength = length(radial);
  if (radialLength <= corner) return point;
  return center + corePoint + radial / radialLength * corner;
}

float emitterVisibility(vec2 receiver, vec4 emitterBounds, float emitterRadius, float emitterDepth) {
  if (emitterDepth >= u_receiverDepth) return 1.0;
  vec2 source = nearestPointOnRoundedBox(receiver, emitterBounds, emitterRadius);
  for (int i = 0; i < 22; i++) {
    if (i >= u_occluderCount) break;
    float occluderDepth = u_occluders[i].y;
    float transmission = u_occluders[i].z;
    if (transmission >= 1.0 || emitterDepth >= occluderDepth || occluderDepth >= u_receiverDepth) continue;
    if (segmentIntersectsRoundedBox(receiver, source, u_occluderBounds[i], u_occluders[i].x)) return 0.0;
  }
  return 1.0;
}

vec3 emitterLight(vec2 p) {
  vec3 light = vec3(0.0);
  for (int i = 0; i < 22; i++) {
    if (i >= u_emitterCount) break;
    vec4 bounds = u_emitterBounds[i];
    float distance = roundedEmitterDistance(p, bounds, u_emitters[i].x);
    float radius = max(u_emitters[i].z, 1.0);
    float field = exp(-(distance * distance) / (2.0 * radius * radius)) * u_emitters[i].w;
    light += u_emitterColors[i].rgb * field * emitterVisibility(p, bounds, u_emitters[i].x, u_emitters[i].y);
  }
  return light;
}

// Les contenus lumineux emploient strictement le même couple de portée que
// le curseur. La seule différence est que leur position est la boîte de
// l'élément : un cadre de pano éclaire depuis son bord le plus proche.
vec3 emitterCursorLight(vec2 p) {
  vec3 light = vec3(0.0);
  for (int i = 0; i < 22; i++) {
    if (i >= u_emitterCount) break;
    vec4 bounds = u_emitterBounds[i];
    float distance = roundedEmitterDistance(p, bounds, u_emitters[i].x);
    float distanceSquared = distance * distance;
    float focused = 1.32 * exp(-distanceSquared / (2.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0));
    // Les éléments fixes conservent seulement le foyer du curseur. Sa portée
    // diffuse convient à une source unique mobile, mais s'additionnerait sur
    // toute la longueur de plusieurs cartes de pano.
    float field = focused * (u_emitters[i].w / ${LIQUID_MATERIAL.emitter.strength});
    light += u_emitterColors[i].rgb * field * emitterVisibility(p, bounds, u_emitters[i].x, u_emitters[i].y);
  }
  return light;
}

vec3 sourceColor(vec2 uv) {
  // Un champ strictement neutre : aucune lueur de décor ne vient pré-éclairer
  // les coins. Les rares objets de panoplie marqués comme émetteurs sont la
  // seule exception : ils projettent une présence locale mesurée en pixels.
  vec3 neutral = u_lightTheme > .5 ? vec3(.965, .975, 1.0) : vec3(.012, .016, .026);
  // Les sources fixes n'éclairent pas le fond nu : elles ne se révèlent que
  // lorsqu'une surface de verre reçoit leur halo de proximité.
  return neutral;
}

void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 uv = p / u_resolution;
  vec3 base = sourceColor(uv);
  if (u_lensCount == 0) { outColor = vec4(base, 1.0); return; }
  vec4 lens = vec4(0.0);
  float nearestLensDistance = 1e6;
  float selectedLensArea = 1e20;
  float primaryLens = 0.0;
  float lensRadius = ${LIQUID_MATERIAL.radius}.0;
  float exteriorRimOnly = 0.0;
  bool selectedInside = false;

  for (int i = 0; i < 6; i++) {
    if (i >= u_lensCount) break;
    vec2 candidateHalfSize = .5 * u_lenses[i].zw;
    float candidateDistance = sdRoundBox(p - u_lenses[i].xy - .5 * u_lenses[i].zw, candidateHalfSize, min(candidateHalfSize.y, u_lensRadii[i]));
    bool candidateInside = candidateDistance <= 0.0;
    // Toute lentille enfant a priorité sur son parent : recherche, portrait et
    // action primaire emploient ainsi exactement le même matériau de bord.
    float candidateArea = candidateHalfSize.x * candidateHalfSize.y;
    bool replaceLens = (candidateInside && (!selectedInside || candidateArea < selectedLensArea)) || (!candidateInside && !selectedInside && candidateDistance < nearestLensDistance);
    if (replaceLens) {
      nearestLensDistance = candidateDistance;
      selectedLensArea = candidateArea;
      lens = u_lenses[i];
      lensRadius = u_lensRadii[i];
      // Explicit ownership supplied by the scene; null never promotes a lens.
      primaryLens = u_hasPrimary > .5 && i == u_primaryIndex ? 1.0 : 0.0;
      exteriorRimOnly = u_lensExteriorRims[i];
      selectedInside = candidateInside;
    }
  }

  vec2 local = p - lens.xy - .5 * lens.zw;
  vec2 halfSize = .5 * lens.zw;
  float radius = min(halfSize.y, lensRadius);
  float d = sdRoundBox(local, halfSize, radius);
  float edgeAA = ${LIQUID_MATERIAL.sdf.edgeAA}.0;
  float inside = 1.0 - smoothstep(-edgeAA, edgeAA, d);
  float outside = smoothstep(9.0, 0.0, d) * (1.0 - inside);

  vec2 e = vec2(1.0, 0.0);
  vec2 grad = vec2(
    sdRoundBox(local + e.xy, halfSize, radius) - sdRoundBox(local - e.xy, halfSize, radius),
    sdRoundBox(local + e.yx, halfSize, radius) - sdRoundBox(local - e.yx, halfSize, radius)
  );
  vec2 normal = grad / max(length(grad), .0001);
  float bevel = 1.0 - smoothstep(${LIQUID_MATERIAL.bevel.near}, ${LIQUID_MATERIAL.bevel.far}, -d);
  float sizeFactor = clamp(halfSize.y / 33.0, .7, 1.3);
  float calibratedProfile = .28 * bevel + .72 * bevel * bevel;
  vec2 refractedPx = p + normal * calibratedProfile * 17.0 * sizeFactor;
  vec3 refracted = sourceColor(refractedPx / u_resolution);

  float lightMaterial = u_lightTheme;
  vec3 darkMaterial = vec3(.055, .075, .12);
  vec3 lightMaterialColor = vec3(.96, .975, 1.0);
  vec3 material = mix(darkMaterial, lightMaterialColor, lightMaterial);
  float baseOpacity = mix(.18, .13, lightMaterial);
  float opacity = baseOpacity * (.26 + .74 * bevel);

  float key = 0.0;
  float rimProfile = smoothstep(${LIQUID_MATERIAL.rim.outer}, ${LIQUID_MATERIAL.rim.inner}, abs(d));
  // Son bord reste neutre et uniforme, simplement plus présent afin de rester
  // lisible sur le fond sombre sans inventer une direction de lumière.
  float rim = rimProfile * (.22 + .88 * key);
  vec3 reflectedColor = sourceColor(clamp((p - normal * 10.0) / u_resolution, vec2(0.0), vec2(1.0)));
  vec3 reflectionTint = mix(vec3(1.0), min(reflectedColor * 1.35, vec3(1.0)), .46);
  vec3 adaptedReflectionTint = mix(reflectionTint, vec3(.10, .15, .24), lightMaterial * .38);
  vec3 localEmitterLight = emitterLight(p);
  float localEmitterEnergy = max(max(localEmitterLight.r, localEmitterLight.g), localEmitterLight.b);
  vec3 localEmitterTint = localEmitterLight / max(localEmitterEnergy, .0001);
  vec3 localEmitterCursorLight = emitterCursorLight(p);
  float localEmitterCursorEnergy = max(max(localEmitterCursorLight.r, localEmitterCursorLight.g), localEmitterCursorLight.b);
  vec3 localEmitterCursorTint = localEmitterCursorLight / max(localEmitterCursorEnergy, .0001);

  // Le bouton « dégâts » est une source dynamique à part entière : son curseur
  // virtuel se déplace 14 px hors de son périmètre et sa lumière peut donc
  // atteindre les autres lentilles Liquid Glass proches.
  float virtualDistance = 0.0;
  float virtualField = 0.0;
  float virtualEmitterDiffuse = 0.0;
  float virtualEmitterFocused = 0.0;
  vec2 virtualDirection = vec2(0.0);
  vec3 virtualTint = vec3(0.0);
  float traceEnabled = u_hasPrimary;
  // Do not evaluate a path at all when absent: zero * NaN is not zero in GLSL.
  if (traceEnabled > .5) {
  vec4 traceLens = u_lenses[u_primaryIndex];
  float traceLensRadius = u_lensRadii[u_primaryIndex];
  vec2 traceCenter = traceLens.xy + .5 * traceLens.zw;
  vec2 traceHalfSize = .5 * traceLens.zw;
  float traceRadius = min(traceHalfSize.y, traceLensRadius);
  float tracePhase = u_time / 6.4;
  vec2 tracePoint = roundedRectPath(tracePhase, traceHalfSize, traceRadius);
  vec2 traceAhead = roundedRectPath(tracePhase + .0015, traceHalfSize, traceRadius);
  vec2 traceTangent = normalize(traceAhead - tracePoint);
  vec2 traceGradient = vec2(
    sdRoundBox(tracePoint + e.xy, traceHalfSize, traceRadius) - sdRoundBox(tracePoint - e.xy, traceHalfSize, traceRadius),
    sdRoundBox(tracePoint + e.yx, traceHalfSize, traceRadius) - sdRoundBox(tracePoint - e.yx, traceHalfSize, traceRadius)
  );
  vec2 traceNormal = traceGradient / max(length(traceGradient), .0001);
  vec2 virtualCursorPoint = traceCenter + tracePoint + traceNormal * 14.0;
  vec2 virtualCursorDelta = virtualCursorPoint - p;
  virtualDistance = length(virtualCursorDelta);
  // Même intensité reçue au bord (le curseur est à 14 px), mais une portée
  // raccourcie : la couleur reste une apparition qui voyage, pas une teinte
  // qui s'installe sur toute la capsule.
  float virtualDiffuse = .79 * exp(-(virtualDistance * virtualDistance) / (2.0 * 85.0 * 85.0));
  float virtualFocused = 1.42 * exp(-(virtualDistance * virtualDistance) / (2.0 * 30.0 * 30.0));
  // Dans le bouton, le tracé garde son halo court, calibré pour une capsule.
  virtualField = traceEnabled * primaryLens * (virtualDiffuse + virtualFocused);
  // Hors du bouton, ce même point animé devient un émetteur Frost canonique :
  // même présence diffuse et même foyer que les slots colorés fixes.
  virtualEmitterDiffuse = traceEnabled * ${LIQUID_MATERIAL.emitter.strength} * exp(-(virtualDistance * virtualDistance) / (2.0 * ${LIQUID_MATERIAL.emitter.diffuseRadius}.0 * ${LIQUID_MATERIAL.emitter.diffuseRadius}.0));
  virtualEmitterFocused = traceEnabled * 1.32 * exp(-(virtualDistance * virtualDistance) / (2.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0));
  float virtualEmitterEnergy = (virtualEmitterDiffuse + virtualEmitterFocused) * (1.0 - primaryLens);
  virtualDirection = virtualCursorDelta / max(virtualDistance, .001);
  // Les couleurs suivent le sens du trajet, et non l'axe de l'écran. Ainsi
  // le bleu reste derrière la source et le rose devant elle, même en bas ou
  // dans les arrondis où le sens s'inverse naturellement.
  float traceAlong = dot(p - traceCenter - tracePoint, traceTangent);
  vec3 virtualCursorColor = mix(vec3(.10, .72, 1.0), vec3(1.0, .24, .73), smoothstep(-36.0, 36.0, traceAlong));
  float virtualWhiteCore = exp(-dot(local - tracePoint, local - tracePoint) / (2.0 * 7.0 * 7.0));
  virtualTint = mix(virtualCursorColor, vec3(1.0), virtualWhiteCore * .20);
  }

  vec2 cursorDelta = u_cursor - p;
  // Un seul champ lumineux pour toute la scène : chaque fragment regarde sa
  // distance physique au curseur, jamais la proximité du curseur avec le bord
  // du panneau auquel il appartient. Cela rend la transition continue entre
  // les panneaux, y compris quand le curseur est à l'intérieur de l'un d'eux.
  float cursorDistance = length(cursorDelta);
  float diffuseField = .78 * exp(-(cursorDistance * cursorDistance) / (2.0 * ${LIQUID_MATERIAL.cursor.diffuseRadius}.0 * ${LIQUID_MATERIAL.cursor.diffuseRadius}.0));
  float focusedField = 1.32 * exp(-(cursorDistance * cursorDistance) / (2.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0 * ${LIQUID_MATERIAL.cursor.focusedRadius}.0));
  float cursorField = diffuseField + focusedField;
  float edgeReceiver = pow(bevel, .78);
  float cursorReflection = u_cursorActive * inside * min(cursorField, 1.0) * (1.0 - exteriorRimOnly);
  float virtualReflection = inside * min(virtualField, 1.0);
  vec3 cursorTint = mix(vec3(.10, .72, 1.0), vec3(1.0, .24, .73), smoothstep(-120.0, 120.0, cursorDelta.x));
  float realRimLight = u_cursorActive * cursorField * edgeReceiver;
  float virtualRimLight = virtualField * edgeReceiver;
  float rimLight = realRimLight + virtualRimLight;
  vec3 rimCursorTint = mix(cursorTint, virtualTint, virtualRimLight / max(rimLight, .0001));
  vec3 litRimTint = mix(adaptedReflectionTint, rimCursorTint, clamp(rimLight * .94, 0.0, 1.0));
  vec2 cursorDirection = cursorDelta / max(length(cursorDelta), .001);
  // La face réceptrice reste la même depuis l'intérieur ou l'extérieur.
  // Avec max(..., 0), le hotspot s'annulait dès que le curseur entrait.
  // Une petite assise évite qu'un angle arrondi perde soudainement son éclat
  // entre deux directions de normale. Le hotspot reste concentré près de la
  // source, mais suit enfin les courbes de manière continue.
  float grazing = mix(.22, 1.0, pow(abs(dot(normal, cursorDirection)), 4.0));
  float closeFocus = 1.0 - smoothstep(8.0, 88.0, cursorDistance);
  float virtualGrazing = mix(.22, 1.0, pow(abs(dot(normal, virtualDirection)), 4.0));
  float virtualCloseFocus = 1.0 - smoothstep(8.0, 88.0, virtualDistance);
  float edgeHotspot = rimProfile * (u_cursorActive * cursorField * grazing * closeFocus + virtualField * virtualGrazing * virtualCloseFocus);
  // La lumière de panoplie ne colore presque pas la face entière, mais son
  // bord de verre doit clairement la recevoir quand une pièce est proche.
  float staticEmitterRim = rimProfile * (localEmitterEnergy * .10 + localEmitterCursorEnergy * .42) * (1.0 - primaryLens);
  float virtualEmitterRim = rimProfile * (virtualEmitterDiffuse * .10 + virtualEmitterFocused * .42) * (1.0 - primaryLens);
  float emitterRim = staticEmitterRim + virtualEmitterRim;
  float rimEnergy = rim + rimProfile * rimLight * .92 + edgeHotspot * .03 + emitterRim;

  vec3 glass = mix(refracted, material, opacity);
  glass += (adaptedReflectionTint * key * .30 + litRimTint * rimEnergy) * (1.0 - lightMaterial);
  glass += localEmitterTint * staticEmitterRim * .70 * (1.0 - lightMaterial);
  glass += virtualTint * virtualEmitterRim * .70 * (1.0 - lightMaterial);
  glass += vec3(1.0) * rimProfile * min(localEmitterCursorEnergy, 1.0) * .24 * (1.0 - lightMaterial) * (1.0 - primaryLens);
  glass += vec3(1.0) * rimProfile * min(virtualEmitterFocused, 1.0) * .24 * (1.0 - lightMaterial) * (1.0 - primaryLens);
  float clearRimMix = clamp(rimEnergy * .80, 0.0, .70) * lightMaterial;
  glass = mix(glass, litRimTint, clearRimMix);

  vec3 cursorSurface = cursorTint * .075 + vec3(1.0) * .025;
  glass += cursorSurface * cursorReflection * (1.0 - lightMaterial);
  glass = mix(glass, cursorTint, cursorReflection * .07 * lightMaterial);
  vec3 virtualSurface = virtualTint * .075 + vec3(1.0) * .025;
  glass += virtualSurface * virtualReflection * (1.0 - lightMaterial);
  glass = mix(glass, virtualTint, virtualReflection * .07 * lightMaterial);

  float innerDepth = max(-d, 0.0);
  float innerFacing = mix(.26, 1.0, pow(abs(dot(normal, cursorDirection)), 1.65));
  float innerHaloProfile = exp(-innerDepth * innerDepth / (2.0 * 4.5 * 4.5));
  float innerHalo = u_cursorActive * cursorField * closeFocus * innerFacing * innerHaloProfile * inside * (1.0 - exteriorRimOnly);
  glass += cursorTint * innerHalo * .55 + vec3(1.0) * innerHalo * .20;
  float virtualInnerFacing = mix(.26, 1.0, pow(abs(dot(normal, virtualDirection)), 1.65));
  float virtualInnerHalo = virtualField * virtualCloseFocus * virtualInnerFacing * innerHaloProfile * inside;
  glass += virtualTint * virtualInnerHalo * .55 + vec3(1.0) * virtualInnerHalo * .20;
  // Même raccord lumière/bord que pour le curseur : couleur + noyau blanc,
  // mais seulement au point où le contenu et le verre sont physiquement proches.
  float emitterReflection = inside * min(localEmitterCursorEnergy, 1.0) * (1.0 - primaryLens);
  vec3 emitterSurface = localEmitterCursorTint * .075 + vec3(1.0) * .025;
  glass += emitterSurface * emitterReflection * (1.0 - lightMaterial);
  glass = mix(glass, localEmitterCursorTint, emitterReflection * .07 * lightMaterial);
  float emitterInnerHalo = min(localEmitterCursorEnergy, 1.0) * innerHaloProfile * inside * (1.0 - primaryLens);
  glass += localEmitterCursorTint * emitterInnerHalo * .38 * (1.0 - lightMaterial);
  glass += vec3(1.0) * emitterInnerHalo * .14 * (1.0 - lightMaterial);
  float virtualEmitterInnerHalo = min(virtualEmitterFocused, 1.0) * innerHaloProfile * inside * (1.0 - primaryLens);
  glass += virtualTint * virtualEmitterInnerHalo * .38 * (1.0 - lightMaterial);
  glass += vec3(1.0) * virtualEmitterInnerHalo * .14 * (1.0 - lightMaterial);

  float shadow = outside * mix(.12, .065, lightMaterial);
  vec3 shadedBase = base * (1.0 - shadow);
outColor = vec4(mix(shadedBase, glass, inside), 1.0);
}`

export const OVERLAY_FRAGMENT_SHADER_SOURCE = FRAGMENT_SHADER_SOURCE.replace(
  'outColor = vec4(mix(shadedBase, glass, inside), 1.0);',
  `float overlayAlpha = inside * clamp(opacity + rimProfile * (.14 + rimEnergy * .48) + cursorReflection * .10 + innerHalo * .12, .06, .82);
  // Invariant Overlay : hors d'une lentille, le framebuffer doit être
  // strictement transparent. Ne jamais conserver glass avec alpha nul : cela
  // laisserait du RGB résiduel dans les passes LOW/HIGH.
  outColor = overlayAlpha == 0.0 ? vec4(0.0) : vec4(glass, overlayAlpha);`,
).replace(
  'if (u_lensCount == 0) { outColor = vec4(base, 1.0); return; }',
  'if (u_lensCount == 0) { outColor = vec4(0.0); return; }',
).replace(
  'primaryLens = u_hasPrimary > .5 && i == u_primaryIndex ? 1.0 : 0.0;',
  'primaryLens = 0.0;',
).replace(
  'float traceEnabled = u_hasPrimary;',
  'float traceEnabled = 0.0;',
)

export const LIQUID_SHADER_REFERENCE_HASHES = {
  vertex: '20eda84792fbcb420148252b3b609ef6f1df84e20311769843f5af616906c302',
  fragment: 'e9633204006d963b1db40be2c978d327212e0e1663e7cda1a185b9e0888ac8ef',
  // Sortie strictement transparente hors lentille.
  overlay: '0e7061d9517518d564425cd0ace2541be1f232b41358155470efef0d4f1f08d0',
} as const
