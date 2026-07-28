import * as THREE from 'three'

export default function initCamera() {
  const camera = new THREE.PerspectiveCamera(95, this.vw / this.vh, 0.001, 1)
  camera.position.set(0,0,1)
  return camera
}
