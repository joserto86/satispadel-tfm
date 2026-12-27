import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import type { ReactNode } from 'react'

afterEach(() => {
  cleanup()
})

vi.mock('swiper/react', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react')
  const { useState, useRef, useCallback, forwardRef } = React

  const Swiper = forwardRef(({
    children,
    slidesPerView = 1,
    spaceBetween: _spaceBetween,
    navigation: _navigation,
    modules: _modules,
    onSlideChange,
    ...rest
  }, _ref) => {
    void _spaceBetween
    void _navigation
    void _modules
    void _ref
    const [, forceUpdate] = useState(0)
    const indexRef = useRef(0)

    const instance = useRef({
      activeIndex: 0,
      slideTo: useCallback((index: number) => {
        if (indexRef.current !== index) {
          indexRef.current = index
          forceUpdate((n) => n + 1)
          onSlideChange?.({ activeIndex: index })
        }
      }, [onSlideChange]),
      slidePrev: useCallback(() => {
        const next = Math.max(0, indexRef.current - 1)
        indexRef.current = next
        forceUpdate((n) => n + 1)
        onSlideChange?.({ activeIndex: next })
      }, [onSlideChange]),
      slideNext: useCallback(() => {
        const next = indexRef.current + 1
        indexRef.current = next
        forceUpdate((n) => n + 1)
        onSlideChange?.({ activeIndex: next })
      }, [onSlideChange]),
    })

    if (_ref) {
      ;(_ref as { current: { swiper: { activeIndex: number; slideTo: (index: number) => void; slidePrev: () => void; slideNext: () => void } | null } | null }).current = { swiper: instance.current }
    }

    const allChildren = React.Children.toArray(children)
    const slideChildren = allChildren.filter(
      (child) => React.isValidElement(child) && !child.props.slot
    )
    const navChildren = allChildren.filter(
      (child) => React.isValidElement(child) && child.props.slot
    )
    const visible = slideChildren.slice(
      indexRef.current,
      indexRef.current + Number(slidesPerView)
    )
    const swiperEl = React.createElement('div', { key: 'swiper', className: 'swiper', ...rest })
    const slideEls = visible.map((child, i) =>
      React.isValidElement(child)
        ? React.cloneElement(child, { key: `slide-${i}` })
        : child
    )
    const navEls = navChildren.map((child, i) =>
      React.isValidElement(child)
        ? React.cloneElement(child, { key: `nav-${i}` })
        : child
    )

    return React.createElement(
      React.Fragment,
      null,
      swiperEl,
      ...slideEls,
      ...navEls
    )
  })

  const SwiperSlide = forwardRef(({ children, ...rest }: { children?: ReactNode; [key: string]: unknown }, _ref: unknown) => {
    void _ref
    return React.createElement('div', { className: 'swiper-slide', ...rest }, children)
  })

  return { Swiper, SwiperSlide }
})
