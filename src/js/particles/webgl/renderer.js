// node-modules
import * as THREE from 'three'

export const dpi = window.devicePixelRatio

export function initRenderer() {
  const renderer = new THREE.WebGLRenderer({
    alpha: true
  })

  renderer.setClearColor(0xffffff, 0)
  renderer.setPixelRatio(Math.min(2,dpi))
  return renderer
}

export function render() {
  this.renderer.render(this.scene, this.camera)
}

export function resize(callback) {
  this.vw = this.element.offsetWidth
  this.vh = this.element.offsetHeight

  this.ww = window.innerWidth
  this.wh = window.innerHeight

  this.renderer.setSize(this.vw, this.vh)
  this.renderer.setPixelRatio(Math.min(2,dpi))

  // calculate camera
  this.aspect = this.vw / this.vh
  this.camera.aspect = this.aspect

  if(callback) {
    callback()
  }

  this.camera.updateProjectionMatrix()
}
