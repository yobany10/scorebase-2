import { useEffect, useRef, useState } from 'react'
import Spinner from 'react-bootstrap/Spinner'
import TeamEditModal from './TeamEditModal'
import { FiChevronDown, FiMoreHorizontal } from 'react-icons/fi'
import { TbReportSearch } from 'react-icons/tb'
import './ToolBar.css'

const ToolBar = (props) => {
    const toolbarRef = useRef(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const buzzersEnabled = props.buzzerStatus === 'connecting' || props.buzzerStatus === 'live'
    const hasToolbarItems = !props.viewOnly || props.quizData?.savedAt
    const menuLabel = props.viewOnly ? 'Quiz details' : 'Quiz actions'

    useEffect(() => {
        if (!isMenuOpen) return undefined

        const closeOnOutsideClick = (event) => {
            if (!toolbarRef.current?.contains(event.target)) {
                setIsMenuOpen(false)
            }
        }

        document.addEventListener('pointerdown', closeOnOutsideClick)
        return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
    }, [isMenuOpen])

    const handleToolbarClick = (event) => {
        if (event.target.closest?.('button')) {
            setIsMenuOpen(false)
        }
    }

    return (
        <div ref={toolbarRef} className={`toolbar-shell${isMenuOpen ? ' toolbar-shell-open' : ''}`}>
            {hasToolbarItems &&
                <button
                    type='button'
                    className='toolbar-mobile-toggle'
                    aria-controls='toolbar-div'
                    aria-expanded={isMenuOpen}
                    onClick={() => setIsMenuOpen(open => !open)}
                >
                    <FiMoreHorizontal aria-hidden='true' />
                    <span>{menuLabel}</span>
                    <FiChevronDown className='toolbar-mobile-toggle-chevron' aria-hidden='true' />
                </button>
            }
            {props.viewOnly &&
                props.quizData?.savedAt &&
                <div id='toolbar-div'>
                    <p className='toolbar-badge'><TbReportSearch /> View Only</p>
                    <p className='toolbar-data'>Division: {props.division}</p>
                    <p className='toolbar-data'>{new Date(props.quizData.savedAt).toLocaleDateString()}</p>
                    <p className='toolbar-data'>{new Date(props.quizData.savedAt).toLocaleTimeString('en-US')}</p>
                </div>
            }
            {!props.viewOnly &&
                <div id='toolbar-div' onClick={handleToolbarClick}>
                    <button type='button' className='toolbar-button' onClick={props.handleNewQuiz}>New Quiz</button>
                    <button type='button' className='toolbar-button' onClick={props.handleClearQuiz}>Reset Quiz</button>
                    {props.isSaving ?
                        <button type='button' className='toolbar-button' disabled>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              variant='success'
                              role="status"
                              aria-hidden="true"
                            />
                        </button>
                        :
                        <button type='button' className='toolbar-button' onClick={props.handleSaveQuiz}>Save Quiz</button>
                    }
                    <TeamEditModal {...props} />
                    <button
                        type='button'
                        className={`toolbar-button${buzzersEnabled ? ' toolbar-button-active' : ''}`}
                        onClick={buzzersEnabled ? props.stopBuzzer : props.enableBuzzer}
                        aria-pressed={buzzersEnabled}
                    >
                        {buzzersEnabled ? 'Disconnect phone buzzers' : 'Enable phone buzzers'}
                    </button>
                </div>
            }
        </div>
    )
}

export default ToolBar