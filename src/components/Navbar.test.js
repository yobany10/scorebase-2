import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Navbar from './Navbar'

jest.mock('../Profile/LocalProfileProvider', () => ({
  useLocalProfile: () => ({ profile: { displayName: 'Test User' } })
}))

const renderNavbar = () => render(
  <MemoryRouter>
    <Navbar />
  </MemoryRouter>
)

test('toggles the mobile navigation menu accessibly', () => {
  const { container } = renderNavbar()
  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' })
  const menu = container.querySelector('#navbar-links')

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  expect(menuButton).toHaveAttribute('aria-controls', 'navbar-links')
  expect(menu).not.toContainElement(screen.getByRole('link', { name: 'ScoreBase' }))

  userEvent.click(menuButton)

  expect(menuButton).toHaveAttribute('aria-expanded', 'true')
  expect(menuButton).toHaveAccessibleName('Close navigation menu')
  expect(menu).toHaveClass('is-open')
})

test('closes the menu with Escape and restores focus to the button', () => {
  renderNavbar()
  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' })

  userEvent.click(menuButton)
  fireEvent.keyDown(document, { key: 'Escape' })

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  expect(menuButton).toHaveFocus()
})

test('closes the menu after selecting a navigation link', () => {
  renderNavbar()
  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' })

  userEvent.click(menuButton)
  userEvent.click(screen.getByRole('link', { name: 'Dashboard' }))

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})

test('closes the menu when clicking outside the navbar', () => {
  renderNavbar()
  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' })

  userEvent.click(menuButton)
  fireEvent.pointerDown(document.body)

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})
