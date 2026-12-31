import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import ScoreTable from './ScoreTable'

const renderTable = () => {
  const tableRef = createRef()
  const { container } = render(
    <ScoreTable
      ref={tableRef}
      render={() => <tr><td>1</td></tr>}
      mobileView='scoring'
    />
  )
  const tableContainer = container.querySelector('.scoretable-div')
  Object.defineProperties(tableContainer, {
    clientWidth: { configurable: true, value: 372 },
    scrollWidth: { configurable: true, value: 760 }
  })
  tableContainer.scrollTo = jest.fn()

  return { tableRef, tableContainer }
}

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined })
})

test('scrolls to the red and yellow table sides on mobile', () => {
  const { tableRef, tableContainer } = renderTable()

  act(() => tableRef.current.scrollToTeam('yellow'))
  expect(tableContainer.scrollTo).toHaveBeenCalledWith({ left: 388, behavior: 'smooth' })

  act(() => tableRef.current.scrollToTeam('red'))
  expect(tableContainer.scrollTo).toHaveBeenCalledWith({ left: 0, behavior: 'smooth' })
})

test('uses an instant scroll when reduced motion is preferred', () => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: jest.fn().mockReturnValue({ matches: true })
  })
  const { tableRef, tableContainer } = renderTable()

  act(() => tableRef.current.scrollToTeam('yellow'))

  expect(tableContainer.scrollTo).toHaveBeenCalledWith({ left: 388, behavior: 'auto' })
})

test('leaves the table scroll position unchanged on desktop', () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1200 })
  const { tableRef, tableContainer } = renderTable()

  act(() => tableRef.current.scrollToTeam('yellow'))

  expect(tableContainer.scrollTo).not.toHaveBeenCalled()
})
