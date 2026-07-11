import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useReveal(selector = '.reveal', options = {}) {
  const root = useRef(null)
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.from(selector, { opacity: 0, y: 40, duration: .75, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 82%', once: true }, ...options })
    }, root)
    return () => context.revert()
  }, [selector])
  return root
}
