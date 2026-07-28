import * as THREE from 'three'

import { gsap } from 'gsap'

import vertex from './shaders/vertex.glsl'
import fragment from './shaders/fragment.glsl'
import { imageData } from './images-loader'

import { initRenderer, render, initCamera, initScene, resize } from './webgl'

const defaults = {
  element: null,
  slides: [],
  activeSlide: 0,
  randomStart: false,
  meshScale: [0.55,0.7]
}

export default class Particles {
  constructor(props) {
    const options = Object.assign({}, defaults, props)
    if (!options.element || !options.slides.length) {
      return
    }

    this.element = options.element
    this.slides = options.slides
    this.activeSlide = options.activeSlide
    this.randomStart = options.randomStart
    this.meshScale = options.meshScale
    this.gallery = []

    this.renderer = initRenderer.call(this)

    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio))

    this.scene = initScene.call(this)

    this.camera = initCamera.call(this)

    this.scene.add(this.camera)

    this.geometry = new THREE.BufferGeometry()
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        progress: { type: 'f', value: 0 },
        time: { type: 'f', value: 0 },
        noiseStrength: { type: 'f', value: 0 }
      },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true
    })
    this.mesh = null
    this.mouse = { x: 0, y: 0 }

    // bind events
    this.render = this.render.bind(this)
    this.onMouseMove = this.onMouseMove.bind(this)

    window.addEventListener('resize', this.resize.bind(this))
    window.addEventListener('mousemove', this.onMouseMove)

    this.init()
  }

  onMouseMove(e) {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  render() {
    this.material.uniforms.time.value = performance.now() / 1000

    if (this.mesh) {
      const targetY = this.mouse.x * 0.15
      const targetX = -this.mouse.y * 0.15
      this.mesh.rotation.y += (targetY - this.mesh.rotation.y) * 0.15
      this.mesh.rotation.x += (targetX - this.mesh.rotation.x) * 0.15
    }

    render.call(this)
  }

  setActive(active) {
    gsap.to(this.material.uniforms.noiseStrength, {
      value: active ? 1 : 0,
      duration: 0.6
    })
  }

  resize() {
    resize.call(this, () => {
      this.mesh.scale.x = this.aspect * this.meshScale[0]
      this.mesh.scale.y = this.aspect * this.meshScale[1]
    })
  }

  transitionEnd(curSlide) {
    const progress = this.material.uniforms.progress.value
    const position = this.geometry.attributes.position.array
    const targetPosition = this.geometry.attributes.targetPosition.array
    const color = this.geometry.attributes.color.array
    const targetColor = this.geometry.attributes.targetColor.array

    const blendedPositions = position.map(
      (value, i) => value + (targetPosition[i] - value) * progress
    )
    const blendedColors = color.map(
      (value, i) => value + (targetColor[i] - value) * progress
    )

    this.geometry.attributes.position.array = blendedPositions
    this.geometry.attributes.position.needsUpdate = true

    this.geometry.attributes.color.array = blendedColors
    this.geometry.attributes.color.needsUpdate = true

    this.geometry.attributes.targetPosition.array = new Float32Array(
      this.gallery[curSlide].positions
    )
    this.geometry.attributes.targetPosition.needsUpdate = true

    this.geometry.attributes.targetColor.array = new Float32Array(
      this.gallery[curSlide].colors
    )
    this.geometry.attributes.targetColor.needsUpdate = true

    gsap.fromTo(
      this.material.uniforms.progress,
      { value: 0 },
      {
        duration: 0.35,
        value: 1,
        onComplete: () => {
          this.geometry.attributes.position.array = new Float32Array(
            this.gallery[curSlide].positions
          )
          this.geometry.attributes.position.needsUpdate = true

          this.geometry.attributes.color.array = new Float32Array(
            this.gallery[curSlide].colors
          )
          this.geometry.attributes.color.needsUpdate = true

          gsap.set(this.material.uniforms.progress, { value: 0 })
        }
      }
    )
  }

  initScene() {
    const largestIndex = this.gallery.reduce(
      (p, c, i, arr) => (arr[p].positions.length > c.positions.length ? p : i),
      0
    )
    const largest = {
      positions: this.gallery[largestIndex].positions.length,
      colors: this.gallery[largestIndex].colors.length
    }

    this.gallery.forEach((item) => {
      if (item.positions.length < largest.positions) {
        item.positions = item.positions.concat(
          item.positions.slice(0, largest.positions - item.positions.length)
        ) // eslint-disable-line no-param-reassign
      }
      if (item.colors.length < largest.colors) {
        item.colors = item.colors.concat(
          item.colors.slice(-largest.colors + item.colors.length)
        ) // eslint-disable-line no-param-reassign
      }
    })

    let startPositions = this.gallery[this.activeSlide].positions
    if (this.randomStart) {
      startPositions = this.gallery[this.activeSlide].positions.sort(() =>
        Math.random() > 0.5 ? 1 : -1
      )
    }

    this.geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(startPositions, 3)
    )
    this.geometry.setAttribute(
      'targetPosition',
      new THREE.Float32BufferAttribute(startPositions, 3)
    )
    this.geometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(this.gallery[this.activeSlide].colors, 4)
    )
    this.geometry.setAttribute(
      'targetColor',
      new THREE.Float32BufferAttribute(this.gallery[0].colors, 4)
    )

    this.mesh = new THREE.Points(this.geometry, this.material)
    this.scene.add(this.mesh)

    this.resize()
  }

  async init() {
    this.gallery = await Promise.all(imageData(this.slides))

    if (this.gallery) {
      this.initScene()
      gsap.ticker.add(this.render)
    }
  }
}
