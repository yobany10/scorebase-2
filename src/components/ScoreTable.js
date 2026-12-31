import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import Table from 'react-bootstrap/Table'

import './ScoreTable.css'

const ScoreTable = forwardRef((props, ref) => {
    const tableRef = useRef(null)
    const headerRef = useRef(null)
    const headerOffsetRef = useRef(0)

    useImperativeHandle(ref, () => ({
      scrollToTeam: (team) => {
        const table = tableRef.current

        if (!table || window.innerWidth > 900) {
          return
        }

        const maxScrollLeft = Math.max(0, table.scrollWidth - table.clientWidth)
        const left = team === 'yellow' ? maxScrollLeft : 0
        const prefersReducedMotion = typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const behavior = prefersReducedMotion ? 'auto' : 'smooth'

        if (typeof table.scrollTo === 'function') {
          table.scrollTo({ left, behavior })
        } else {
          table.scrollLeft = left
        }
      }
    }), [])

    useEffect(() => {
      let animationFrame = null
      const table = tableRef.current
      const header = headerRef.current
      const scorekeepDiv = table?.closest('.scorekeep-div')

      if (!table || !header) {
        return undefined
      }

      const updateHeaderPosition = () => {
        animationFrame = null
        const scorekeep = scorekeepDiv
        const scorebar = scorekeep?.querySelector('.scorebar-div')

        if (window.innerWidth > 900 || scorekeep?.dataset.mobileView !== 'scoring' || !scorebar) {
          headerOffsetRef.current = 0
          header.style.removeProperty('transform')
          return
        }

        const headerRect = header.getBoundingClientRect()
        const tableRect = table.getBoundingClientRect()
        const scorebarRect = scorebar.getBoundingClientRect()
        const naturalHeaderTop = headerRect.top - headerOffsetRef.current
        const stickyGapValue = getComputedStyle(scorekeep.closest('.scorekeep-container')).getPropertyValue('--scorekeep-mobile-sticky-gap').trim()
        const stickyGap = stickyGapValue.endsWith('rem')
          ? parseFloat(stickyGapValue) * parseFloat(getComputedStyle(document.documentElement).fontSize)
          : parseFloat(stickyGapValue)
        const targetTop = scorebarRect.bottom + (Number.isNaN(stickyGap) ? 8 : stickyGap)
        const desiredOffset = Math.max(0, targetTop - naturalHeaderTop)
        const maxOffset = Math.max(0, tableRect.bottom - naturalHeaderTop - headerRect.height)
        const nextOffset = Math.min(desiredOffset, maxOffset)

        headerOffsetRef.current = nextOffset
        header.style.transform = nextOffset > 0 ? `translateY(${nextOffset}px)` : ''
      }

      const scheduleUpdate = () => {
        if (animationFrame === null) {
          animationFrame = window.requestAnimationFrame(updateHeaderPosition)
        }
      }

      scheduleUpdate()
      window.addEventListener('scroll', scheduleUpdate, { passive: true })
      window.addEventListener('resize', scheduleUpdate)

      const resizeObserver = typeof ResizeObserver === 'function'
        ? new ResizeObserver(scheduleUpdate)
        : null
      resizeObserver?.observe(table)
      const scorebar = scorekeepDiv?.querySelector('.scorebar-div')
      if (scorebar) {
        resizeObserver?.observe(scorebar)
      }

      return () => {
        window.removeEventListener('scroll', scheduleUpdate)
        window.removeEventListener('resize', scheduleUpdate)
        resizeObserver?.disconnect()
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame)
        }
        header.style.removeProperty('transform')
        headerOffsetRef.current = 0
      }
    }, [props.mobileView])

    return (
      <div ref={tableRef} className='scoretable-div'>
        <Table striped borderless hover className='scoretable'>
          <thead ref={headerRef}>
            <tr>
              <th className='dark-cell'>Question</th>
              <th>R1</th>
              <th>R2</th>
              <th>R3</th>
              <th>R4</th>
              <th>R5</th>
              <th>Red</th>
              <th>Yellow</th>
              <th>Y1</th>
              <th>Y2</th>
              <th>Y3</th>
              <th>Y4</th>
              <th>Y5</th>
            </tr>
          </thead>
          <tbody>
            {props.render()}
          </tbody>
        </Table>
        </div>
    )
})

export default ScoreTable