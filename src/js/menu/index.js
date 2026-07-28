import Particles from '../particles'

import gsap from 'gsap/all'

const images = import.meta.glob('../../assets/*.png', { eager: true, import: 'default' })

const resolveSlideImage = name => images[`../../assets/${name}`]

let menuParticles = null

const createWebGlTemplate = () => {
  const main = document.createElement('div')
  main.setAttribute('id', 'menu-particles-container')
  main.className = 'absolute inset-0 w-screen h-screen'

  const element = document.createElement('div')
  element.setAttribute('id', 'menu-particles-element')
  element.setAttribute('data-default-asset', 'eif-towerc0.png')

  main.appendChild(element)

  document.querySelector('.menu__bg').appendChild(main)
}

const getSlides = () => {
  const element = document.getElementById('menu-particles-element')
  const links = document.querySelectorAll('.menu__item a')

  const slides = [
    { src: resolveSlideImage(element.dataset.defaultAsset), opacityBasedShiftX: 0 }
  ]

  links.forEach((link) => {
    slides.push({ src: resolveSlideImage(link.dataset.src), opacityBasedShiftX: 0 })
  })

  return slides
}

const initMenuParticles = () => {
  menuParticles = new Particles({
    container: document.getElementById('menu-particles-container'),
    element: document.getElementById('menu-particles-element'),
    slides: getSlides(),
    randomStart: true
  })
}

let activeIndex = 0

createWebGlTemplate()
initMenuParticles()

const menu = document.querySelector('.menu__content')
const menuItems = document.querySelectorAll('.menu__item')

menuItems.forEach((item, index) => {
  item.addEventListener(
    'mouseenter',
    (e) => {
      e.target.classList.add('opened')

      gsap.to('#menu-particles-container', {
        opacity: 1,
        duration: 0.5
      })

      menuParticles.setActive(true)

      if (menu.classList.contains('particling')) {
        menuParticles.transitionEnd(index + 1, activeIndex)
      } else {
        menuParticles.transitionEnd(index + 1, 0)
        menu.classList.add('particling')
      }
      activeIndex = index + 1
    },
    false
  )

  item.addEventListener(
    'mouseleave',
    (e) => {
      gsap.to('#menu-particles-container', {
        opacity: 0,
        duration: 0.5
      })
      menuParticles.setActive(false)
      e.target.classList.remove('opened')
    },
    false
  )
})
menu.addEventListener('mouseleave', (e) => {
  e.target.classList.remove('particling')
  menuParticles.setActive(false)
  menuParticles.transitionEnd(0, activeIndex)
})
