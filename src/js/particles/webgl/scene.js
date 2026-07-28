// node-modules
import * as THREE from 'three'

export default function initScene() {
  this.element.appendChild(this.renderer.domElement)

  // element sizes
  this.vw = this.element.offsetWidth
  this.vh = this.element.offsetHeight
  // window sizes
  this.ww = window.innerWidth
  this.wh = window.innerHeight

  return new THREE.Scene()
}