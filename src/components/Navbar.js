import React, { useEffect, useRef, useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import { Link, useLocation } from 'react-router-dom'
import { useLocalProfile } from '../Profile/LocalProfileProvider'
import './Navbar.css'

const MainNavbar = () => {
    const { profile } = useLocalProfile()
    const location = useLocation()
    const navbarRef = useRef(null)
    const menuButtonRef = useRef(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    useEffect(() => {
        setIsMenuOpen(false)
    }, [location.pathname])

    useEffect(() => {
        if (!isMenuOpen) return undefined

        const closeOnEscape = (event) => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false)
                menuButtonRef.current?.focus()
            }
        }

        const closeOnOutsideClick = (event) => {
            if (!navbarRef.current?.contains(event.target)) {
                setIsMenuOpen(false)
            }
        }

        document.addEventListener('keydown', closeOnEscape)
        document.addEventListener('pointerdown', closeOnOutsideClick)
        return () => {
            document.removeEventListener('keydown', closeOnEscape)
            document.removeEventListener('pointerdown', closeOnOutsideClick)
        }
    }, [isMenuOpen])

    const closeMenu = () => setIsMenuOpen(false)

    return (
        <nav className={`navbar-div${isMenuOpen ? ' navbar-div-open' : ''}`} aria-label='Primary navigation'>
            <div ref={navbarRef} className='navbar-div-content'>
                <Link className='navbar-brand-link' to='/'>
                    <p className='navbar-logo'>ScoreBase</p>
                </Link>
                <button
                    ref={menuButtonRef}
                    type='button'
                    className='navbar-menu-button'
                    aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-controls='navbar-links'
                    aria-expanded={isMenuOpen}
                    onClick={() => setIsMenuOpen(open => !open)}
                >
                    {isMenuOpen ? <FiX aria-hidden='true' /> : <FiMenu aria-hidden='true' />}
                </button>
                <div
                    id='navbar-links'
                    className={`navbar-links-container${isMenuOpen ? ' is-open' : ''}`}
                >
                    {profile && <Link className='navbar-link navbar-scorekeep' to='/scorekeeping' onClick={closeMenu}>Scorekeep</Link>}
                    {profile && <Link className='navbar-link navbar-dashboard' to='/dashboard' onClick={closeMenu}>Dashboard</Link>}
                    {profile && <Link className='navbar-link navbar-profile' to='/profile' onClick={closeMenu}>Profile</Link>}
                    {!profile && <Link className='navbar-link navbar-login' to='/welcome' onClick={closeMenu}>Get started</Link>}
                </div>
            </div>
        </nav>
    )
}

export default MainNavbar