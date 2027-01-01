// Shared renderer for the two workshop journeys. All controls, projection,
// ray casting, scene objects, camera and simulations remain in Three.js.
// Keep the same input element after a lost context so an active drag survives.
function makeJourneyRenderer() {
  const canvas = document.createElement('canvas')
  let gl, gpu
  try {
    const settings = { antialias: true, stencil: true, alpha: false }
    gl = canvas.getContext('webgl2', settings) || canvas.getContext('webgl', settings)
    if (gl && !gl.isContextLost()) gpu = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true })
  } catch {
    /* A browser or school policy can deny accelerated rendering. */
  }
  if (!gpu) return cpuJourneyRenderer()
  canvas.dataset.renderer = 'webgl'
  const draw = gpu.render.bind(gpu),
    size = gpu.setSize.bind(gpu)
  let backup
  function lost(event) {
    event?.preventDefault()
    if (backup) return
    backup = cpuJourneyRenderer()
    backup.setPixelRatio(gpu.getPixelRatio())
    backup.setSize(canvas.clientWidth || 300, canvas.clientHeight || 180)
    Object.assign(backup.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none' })
    canvas.after(backup.domElement)
    canvas.style.opacity = '0'
    canvas.dataset.renderer = 'fallback'
  }
  canvas.addEventListener('webglcontextlost', lost)
  gpu.setSize = (w, h) => {
    size(w, h)
    if (backup) {
      backup.setPixelRatio(gpu.getPixelRatio())
      backup.setSize(w, h)
    }
  }
  gpu.render = (scene, camera) => {
    if (!backup && gl.isContextLost()) lost()
    if (backup) return backup.render(scene, camera)
    return draw(scene, camera)
  }
  return gpu
}

// The workshop cameras are perspective cameras. Reciprocal camera distance
// is affine in screen space, giving a depth buffer and perspective-correct
// coordinates for the process masks, logic tiles and paper diagrams.
function cpuJourneyRenderer() {
  const canvas = document.createElement('canvas')
  canvas.dataset.renderer = 'canvas'
  const ctx = canvas.getContext('2d', { alpha: false })
  let ratio = 1,
    w = 0,
    h = 0,
    image,
    color,
    depth,
    vertices = new Float32Array(1024)
  const model = new THREE.Matrix4(),
    instance = new THREE.Matrix4(),
    viewProjection = new THREE.Matrix4()
  const clip = new THREE.Matrix4(),
    normal = new THREE.Matrix3(),
    instanceTint = new THREE.Color()
  const maps = new WeakMap()
  let lastScene = null,
    lastTime = -Infinity,
    previousCost = 0
  const setSize = (width, height) => {
    if (!(width > 0 && height > 0)) return
    const scale = Math.min(ratio, Math.sqrt(660000 / (width * height)))
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    const W = Math.max(1, Math.round(width * scale)),
      H = Math.max(1, Math.round(height * scale))
    if (W === w && H === h) return
    w = canvas.width = W
    h = canvas.height = H
    image = ctx.createImageData(w, h)
    color = image.data
    depth = new Float32Array(w * h)
    lastScene = null
  }

  function texture(map) {
    if (!map?.image?.getContext) return null
    const old = maps.get(map)
    if (old && old.version === map.version) return old
    const { width, height } = map.image
    if (!width || !height) return null
    const data = map.image.getContext('2d').getImageData(0, 0, width, height).data
    const tex = { width, height, data, version: map.version, flip: map.flipY }
    maps.set(map, tex)
    return tex
  }

  // Eight values per vertex: x, y, reciprocal distance, RGB, u/z, v/z.
  function triangle(a, b, c, material, tex, reverse) {
    const v = vertices
    const qa = v[a + 2],
      qb = v[b + 2],
      qc = v[c + 2]
    if (!(qa > 0 && qb > 0 && qc > 0)) return
    const ax = v[a],
      ay = v[a + 1],
      bx = v[b],
      by = v[b + 1],
      cx = v[c],
      cy = v[c + 1]
    const abx = bx - ax,
      aby = by - ay,
      acx = cx - ax,
      acy = cy - ay
    const area = abx * acy - aby * acx
    if (!Number.isFinite(area) || Math.abs(area) < 0.0001) return
    const front = reverse ? area > 0 : area < 0
    if (material.side !== THREE.DoubleSide && (material.side === THREE.BackSide ? front : !front)) return

    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
      x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5))
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
      y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5))
    if (x1 < x0 || y1 < y0) return
    const dbx = acy / area,
      dby = -acx / area,
      dcx = -aby / area,
      dcy = abx / area
    const opacity = material.transparent ? material.opacity : 1
    const ar = v[a + 3],
      ag = v[a + 4],
      ab = v[a + 5]
    const br = v[b + 3] - ar,
      bg = v[b + 4] - ag,
      bb = v[b + 5] - ab
    const cr = v[c + 3] - ar,
      cg = v[c + 4] - ag,
      cb = v[c + 5] - ab
    const dzb = qb - qa,
      dzc = qc - qa
    for (let y = y0; y <= y1; y++) {
      let wb = (x0 + 0.5 - ax) * dbx + (y + 0.5 - ay) * dby
      let wc = (x0 + 0.5 - ax) * dcx + (y + 0.5 - ay) * dcy
      for (let j = y * w + x0, end = y * w + x1; j <= end; j++, wb += dbx, wc += dcx) {
        if (wb < -0.000001 || wc < -0.000001 || wb + wc > 1.000001) continue
        const q = qa + wb * dzb + wc * dzc
        if (material.depthTest && q < depth[j] - 1e-8) continue
        let r = ar + wb * br + wc * cr,
          g = ag + wb * bg + wc * cg,
          blue = ab + wb * bb + wc * cb,
          alpha = opacity
        if (tex) {
          const wa = 1 - wb - wc
          const sx = (wa * v[a + 6] + wb * v[b + 6] + wc * v[c + 6]) / q,
            sy = (wa * v[a + 7] + wb * v[b + 7] + wc * v[c + 7]) / q
          const u = Math.min(tex.width - 1, Math.max(0, Math.floor(sx * tex.width)))
          const t = Math.min(tex.height - 1, Math.max(0, Math.floor((tex.flip ? 1 - sy : sy) * tex.height)))
          const k = (t * tex.width + u) * 4
          r *= tex.data[k] / 255
          g *= tex.data[k + 1] / 255
          blue *= tex.data[k + 2] / 255
          alpha *= tex.data[k + 3] / 255
          if (alpha <= 0 || alpha < material.alphaTest) continue
        }
        if (material.depthWrite) depth[j] = q
        const i = j * 4
        if (alpha < 1) {
          const inv = 1 - alpha
          color[i] = r * alpha + inv * color[i]
          color[i + 1] = g * alpha + inv * color[i + 1]
          color[i + 2] = blue * alpha + inv * color[i + 2]
        } else {
          color[i] = r
          color[i + 1] = g
          color[i + 2] = blue
        }
      }
    }
  }

  function part(geometry, material, group, matrix, tint, camera) {
    if (!material || !material.visible || material.opacity <= 0) return
    const attributes = geometry.attributes,
      pos = attributes.position
    if (!pos?.count || !geometry.drawRange.count) return
    const normalAttr = attributes.normal,
      uv = attributes.uv
    const colors = material.vertexColors && attributes.color
    const tex = uv ? texture(material.map) : null
    const m = clip.multiplyMatrices(viewProjection, matrix).elements
    const lit = material.isMeshStandardMaterial && normalAttr
    const nm = lit ? normal.getNormalMatrix(matrix).elements : null
    const c = material.color
    const baseR = c.r * tint.r * 255,
      baseG = c.g * tint.g * 255,
      baseB = c.b * tint.b * 255
    const glow = (material.emissiveIntensity || 0) * 180
    const er = (material.emissive?.r || 0) * glow,
      eg = (material.emissive?.g || 0) * glow,
      eb = (material.emissive?.b || 0) * glow
    const shine = lit ? (1 - material.roughness) * (12 + material.metalness * 63) : 0
    if (vertices.length < pos.count * 8) vertices = new Float32Array(pos.count * 8)
    const v = vertices
    let outside = 15
    for (let i = 0, k = 0; i < pos.count; i++, k += 8) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const d = m[3] * x + m[7] * y + m[11] * z + m[15]
      if (d <= camera.near || d >= camera.far) {
        v[k + 2] = 0
        continue
      }
      const q = 1 / d,
        px = (m[0] * x + m[4] * y + m[8] * z + m[12]) * q,
        py = (m[1] * x + m[5] * y + m[9] * z + m[13]) * q
      outside &= (px < -1 ? 1 : px > 1 ? 2 : 0) | (py < -1 ? 4 : py > 1 ? 8 : 0)
      v[k] = (px + 1) * w * 0.5
      v[k + 1] = (1 - py) * h * 0.5
      v[k + 2] = q
      let brightness = 1,
        highlight = 0
      if (lit) {
        const a = normalAttr.getX(i),
          b = normalAttr.getY(i),
          c = normalAttr.getZ(i)
        const nx = nm[0] * a + nm[3] * b + nm[6] * c,
          ny = nm[1] * a + nm[4] * b + nm[7] * c,
          nz = nm[2] * a + nm[5] * b + nm[8] * c
        const inverse = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1)
        const sun = Math.max(0, (nx * 0.384 + ny * 0.768 + nz * 0.512) * inverse)
        const rim = Math.max(0, (-nx * 0.74 + ny * 0.37 - nz * 0.56) * inverse)
        brightness = 0.6 + 0.09 * ny * inverse + 0.39 * sun + 0.15 * rim
        const glint = Math.max(0, (nx * 0.26 + ny * 0.82 + nz * 0.51) * inverse)
        const p = glint * glint * glint * glint
        highlight = shine * p * p * p
      }
      v[k + 3] = baseR * brightness * (colors ? colors.getX(i) : 1) + er + highlight
      v[k + 4] = baseG * brightness * (colors ? colors.getY(i) : 1) + eg + highlight
      v[k + 5] = baseB * brightness * (colors ? colors.getZ(i) : 1) + eb + highlight
      if (tex) {
        v[k + 6] = uv.getX(i) * q
        v[k + 7] = uv.getY(i) * q
      }
    }
    if (outside) return
    const idx = geometry.index?.array,
      range = geometry.drawRange
    const start = Math.max(range.start, group?.start || 0)
    const end = Math.min(
      idx ? idx.length : pos.count,
      range.start + range.count,
      group ? group.start + group.count : Infinity,
    )
    const flip = matrix.determinant() < 0
    if (idx)
      for (let n = start; n + 2 < end; n += 3)
        triangle(idx[n] * 8, idx[n + 1] * 8, idx[n + 2] * 8, material, tex, flip)
    else
      for (let n = start; n + 2 < end; n += 3) triangle(n * 8, (n + 1) * 8, (n + 2) * 8, material, tex, flip)
  }

  function paint(obj, camera, material, group) {
    const instanced = obj.isInstancedMesh
    const count = instanced ? obj.count : 1
    if (!obj.instanceColor) instanceTint.setRGB(1, 1, 1)
    for (let i = 0; i < count; i++) {
      let transform = obj.matrixWorld
      if (instanced) {
        obj.getMatrixAt(i, instance)
        const k = instance.elements
        if (!k[0] && !k[1] && !k[2] && !k[4] && !k[5] && !k[6]) continue
        transform = model.multiplyMatrices(obj.matrixWorld, instance)
        if (obj.instanceColor) obj.getColorAt(i, instanceTint)
      }
      part(obj.geometry, material, group, transform, instanceTint, camera)
    }
  }
  function render(scene, camera) {
    if (!image) setSize(canvas.clientWidth || 300, canvas.clientHeight || 180)
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    const start = performance.now()
    // Keep input and physics at their original cadence. Cap only presentation
    // when an older device has to draw many thousands of process particles.
    if (lastScene === scene && start - lastTime < Math.min(56, 26 + previousCost * 0.55)) return
    lastScene = scene
    lastTime = start
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    depth.fill(0)
    const bg = scene.background
    const r = Math.round((bg?.r ?? 0.9) * 255),
      g = Math.round((bg?.g ?? 0.91) * 255),
      b = Math.round((bg?.b ?? 0.93) * 255)
    for (let j = 0; j < color.length; j += 4) {
      color[j] = r
      color[j + 1] = g
      color[j + 2] = b
      color[j + 3] = 255
    }
    const glass = []
    const visit = (obj, mat, group) => {
      if (mat?.transparent)
        glass.push({
          obj,
          mat,
          group,
          d: camera.position.distanceToSquared(new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld)),
        })
      else paint(obj, camera, mat, group)
    }
    scene.traverseVisible((obj) => {
      if (!obj.isMesh) return
      if (Array.isArray(obj.material)) {
        for (const g of obj.geometry.groups) visit(obj, obj.material[g.materialIndex], g)
      } else visit(obj, obj.material, null)
    })
    for (const item of glass.sort((a, b) => b.d - a.d)) paint(item.obj, camera, item.mat, item.group)
    ctx.putImageData(image, 0, 0)
    previousCost = performance.now() - start
  }
  return {
    domElement: canvas,
    setSize,
    getPixelRatio: () => ratio,
    setPixelRatio: (v) => {
      ratio = v
    },
    render,
  }
}
