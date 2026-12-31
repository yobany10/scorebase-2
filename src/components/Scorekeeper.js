// todo: add highest question to keep track of where zeros should start for table. Maybe that part of the table can be faded as well.
import React, { useState, useEffect, useMemo, useRef, useContext } from 'react'
import { UNSAFE_NavigationContext, useLocation } from 'react-router-dom'
import Modal from 'react-bootstrap/Modal'
import ToolBar from './ToolBar'
import ScoreTable from './ScoreTable'
import ScoreBar from './ScoreBar'
import QuestionBar from './QuestionBar'
import TimeBar from './Time'
import MaterialSearch from './MaterialSearch'
import NotesBar from './NotesBar'
import QuizBuzzerHost from './QuizBuzzerHost'
import { toast } from 'react-toastify'

import './Scorekeeper.css'
import ScoresheetSetupModal from './ScoresheetSetupModal'
import {ActiveLineupContext} from './ActiveLineupContext'
import { useQuizBuzzerHost } from '../realtime/useQuizBuzzerHost'
import { applyAcceptedBuzzerBuzz } from '../realtime/quizBuzzerHostUi'
import { createQuiz, updateQuiz } from '../storage/scorebaseDb'
import { calculateQuizzerValue as scoreQuizzerQuestion } from '../utils/quizScoring'

const Scorekeeper = () => {
    const { navigator } = useContext(UNSAFE_NavigationContext)
    const location = useLocation()
    const [redBonusStart, setRedBonusStart] = useState(true)
    const [yellowBonusStart, setYellowBonusStart] = useState(true)
    const [pendingLeave, setPendingLeave] = useState(null)
    const savedQuizSnapshot = useRef(null)
    const scoreTableRef = useRef(null)
    const hasUnsavedChangesRef = useRef(false)
    const unblockNavigationRef = useRef(null)
    const [navigationBlockKey, setNavigationBlockKey] = useState(0)
    const [redName, setRedName] = useState('Red')
    const [yellowName, setYellowName] = useState('Yellow')
    const [red1Name, setRed1Name] = useState('R1')
    const [red2Name, setRed2Name] = useState('R2')
    const [red3Name, setRed3Name] = useState('R3')
    const [red4Name, setRed4Name] = useState('R4')
    const [red5Name, setRed5Name] = useState('R5')
    const [yellow1Name, setYellow1Name] = useState('Y1')
    const [yellow2Name, setYellow2Name] = useState('Y2')
    const [yellow3Name, setYellow3Name] = useState('Y3')
    const [yellow4Name, setYellow4Name] = useState('Y4')
    const [yellow5Name, setYellow5Name] = useState('Y5')
    const [red1Id, setRed1Id] = useState(null)
    const [red2Id, setRed2Id] = useState(null)
    const [red3Id, setRed3Id] = useState(null)
    const [red4Id, setRed4Id] = useState(null)
    const [red5Id, setRed5Id] = useState(null)
    const [yellow1Id, setYellow1Id] = useState(null)
    const [yellow2Id, setYellow2Id] = useState(null)
    const [yellow3Id, setYellow3Id] = useState(null)
    const [yellow4Id, setYellow4Id] = useState(null)
    const [yellow5Id, setYellow5Id] = useState(null)
    const [activeRedQuizzers, setActiveRedQuizzers] = useState([])
    const [activeYellowQuizzers, setActiveYellowQuizzers] = useState([])
    const [teamConfirmed, setTeamConfirmed] = useState({red: false, yellow: false})
    const [division, setDivision] = useState('Experienced')
    const [question, setQuestion] = useState(1)
    const [currentTime, setCurrentTime] = useState(0)
    const [quizTableData, setQuizTableData] = useState([])
    const [notes, setNotes] = useState([])
    const [searchList, setSearchList] = useState([])
    const [isSaved, setIsSaved] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [quizId, setQuizId] = useState(null)
    const [isPending, setIsPending] = useState(false)
    const [isShownR1, setIsShownR1] = useState(false)
    const [isShownR2, setIsShownR2] = useState(false)
    const [isShownR3, setIsShownR3] = useState(false)
    const [isShownR4, setIsShownR4] = useState(false)
    const [isShownR5, setIsShownR5] = useState(false)
    const [isShownY1, setIsShownY1] = useState(false)
    const [isShownY2, setIsShownY2] = useState(false)
    const [isShownY3, setIsShownY3] = useState(false)
    const [isShownY4, setIsShownY4] = useState(false)
    const [isShownY5, setIsShownY5] = useState(false)
    const [showSetupModal, setShowSetupModal] = useState(true)
    const [mobileView, setMobileView] = useState('scoring')

    const handleTeamAction = (team) => {
        scoreTableRef.current?.scrollToTeam(team)
    }

    const resetQuizzerIndicators = () => {
        setIsShownR1(false)
        setIsShownR2(false)
        setIsShownR3(false)
        setIsShownR4(false)
        setIsShownR5(false)
        setIsShownY1(false)
        setIsShownY2(false)
        setIsShownY3(false)
        setIsShownY4(false)
        setIsShownY5(false)
    }

    const handleNewQuiz = () => {
        savedQuizSnapshot.current = null
        setRedBonusStart(true)
        setYellowBonusStart(true)
        setRedName('Red')
        setYellowName('Yellow')
        setRed1Name('R1')
        setRed2Name('R2')
        setRed3Name('R3')
        setRed4Name('R4')
        setRed5Name('R5')
        setYellow1Name('Y1')
        setYellow2Name('Y2')
        setYellow3Name('Y3')
        setYellow4Name('Y4')
        setYellow5Name('Y5')
        setRed1Id(null)
        setRed2Id(null)
        setRed3Id(null)
        setRed4Id(null)
        setRed5Id(null)
        setYellow1Id(null)
        setYellow2Id(null)
        setYellow3Id(null)
        setYellow4Id(null)
        setYellow5Id(null)
        setActiveRedQuizzers([])
        setActiveYellowQuizzers([])
        setTeamConfirmed({red: false, yellow: false})
        setQuestion(1)
        setCurrentTime(0)
        setQuizTableData(initialQuizData)
        setNotes(initialNotesData)
        setSearchList(initialSearchListData)
        setIsPending(false)
        setIsSaved(false)
        setQuizId(null)
        resetQuizzerIndicators()
        setShowSetupModal(true)
        setMobileView('scoring')
    }

    const handleDivisionChange = () => {
        setRedBonusStart(true)
        setYellowBonusStart(true)
        setQuestion(1)
        setCurrentTime(0)
        setQuizTableData(initialQuizData)
        setNotes(initialNotesData)
        setSearchList(initialSearchListData)
        setIsPending(false)
        setIsSaved(false)
    }

    const handleClearQuiz = () => {
        handleDivisionChange()
        setQuizId(null)
        resetQuizzerIndicators()
    }

    const requestNewQuiz = () => {
        if (hasUnsavedChangesRef.current) {
            setPendingLeave({ action: 'newQuiz' })
            return
        }
        handleNewQuiz()
    }

    const requestClearQuiz = () => {
        if (hasUnsavedChangesRef.current) {
            setPendingLeave({ action: 'clearQuiz' })
            return
        }
        handleClearQuiz()
    }

    useEffect(() => {
        handleDivisionChange()
    }, [division])

    useEffect(() => {
        if (!showSetupModal) {
            window.scrollTo(0, 0)
        }
    }, [showSetupModal])

    let initialQuizData = []

    for (let i = 1; i <= ((division === 'Intermediate' || division === 'Experienced') ? 20 : 15); i++) {
        initialQuizData.push(
            {
                question: i,
                red1 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                red2 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                red3 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                red4 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                red5 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                yellow1 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                yellow2 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                yellow3 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                yellow4 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                },
                yellow5 : {
                    interruption: false,
                    correct: false,
                    error: false,
                    foul: false,
                    quizOut: false
                }
            }
        )
    }

    let initialNotesData = []

    for (let i = 1; i <= ((division === 'Intermediate' || division === 'Experienced') ? 20 : 15); i++) {
        initialNotesData.push(
            {
                question: i,
                note: ''
            }
        )
    }

    let initialSearchListData = []

    for (let i = 1; i <= ((division === 'Intermediate' || division === 'Experienced') ? 20 : 15); i++) {
        initialSearchListData.push(
            ''
        )
    }

    useEffect(() => {
        setQuizTableData(initialQuizData)
        setNotes(initialNotesData)
        setSearchList(initialSearchListData)
    }, [])

    const renderScoreTable = () => {
        if (quizTableData !== []) {
            return quizTableData.map((item) => {
                return <tr key={`${item.question}tr`} className={item.question === question ? 'highlight-row' : null} onClick={(e) => handleTableRowClick(e, item)}>
                            <td key={`${item.question}`} className='dark-cell'>{item.question}</td>
                            <td key={`${item.question}r1`}>{calculateQuizzerValue(item, 'red1')}{calculateQuizzerActions(item, 'red1')}</td>
                            <td key={`${item.question}r2`}>{calculateQuizzerValue(item, 'red2')}{calculateQuizzerActions(item, 'red2')}</td>
                            <td key={`${item.question}r3`}>{calculateQuizzerValue(item, 'red3')}{calculateQuizzerActions(item, 'red3')}</td>
                            <td key={`${item.question}r4`}>{calculateQuizzerValue(item, 'red4')}{calculateQuizzerActions(item, 'red4')}</td>
                            <td key={`${item.question}r5`}>{calculateQuizzerValue(item, 'red5')}{calculateQuizzerActions(item, 'red5')}</td>
                            <td key={`${item.question}teamr`} className='dark-cell'>{calculateTeamScore(item.question, 'red')}</td>
                            <td key={`${item.question}teamy`} className='dark-cell'>{calculateTeamScore(item.question, 'yellow')}</td>
                            <td key={`${item.question}y1`}>{calculateQuizzerValue(item, 'yellow1')}{calculateQuizzerActions(item, 'yellow1')}</td>
                            <td key={`${item.question}y2`}>{calculateQuizzerValue(item, 'yellow2')}{calculateQuizzerActions(item, 'yellow2')}</td>
                            <td key={`${item.question}y3`}>{calculateQuizzerValue(item, 'yellow3')}{calculateQuizzerActions(item, 'yellow3')}</td>
                            <td key={`${item.question}y4`}>{calculateQuizzerValue(item, 'yellow4')}{calculateQuizzerActions(item, 'yellow4')}</td>
                            <td key={`${item.question}y5`}>{calculateQuizzerValue(item, 'yellow5')}{calculateQuizzerActions(item, 'yellow5')}</td>
                        </tr>
            })
        }
        return (<tr>
            <td>1</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
            <td>10</td>
            <td>10</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
            <td>0</td>
          </tr>)
      }

    useEffect(() => {
        renderScoreTable()
    })

    const calculateQuizzerActions = (item, quizzer) => {
        let actionCodes = ''
        let didRespond = false
        if (quizTableData.length !== 0) {
            if (item[quizzer].interruption) {
                didRespond = true
                actionCodes = actionCodes.concat('I')
            }
            if (item[quizzer].correct) {
                didRespond = true
                actionCodes = actionCodes.concat('C')
            }
            if (item[quizzer].error) {
                didRespond = true
                actionCodes = actionCodes.concat('E')
            }
            if (item[quizzer].foul) {
                didRespond = true
                actionCodes = actionCodes.concat('F')
            }
        }
        if (didRespond) {
            return <>
                {item[quizzer].interruption ? <sup className='quizzer-action-sup-i'>I</sup> : null}
                {item[quizzer].correct ? <sup className='quizzer-action-sup-c'>C</sup> : null}
                {item[quizzer].error ? <sup className='quizzer-action-sup-e'>E</sup> : null}
                {item[quizzer].foul ? <sup className='quizzer-action-sup-f'>F</sup> : null}
                </>
        }
    }

    const handleTableRowClick = (e, item) => {
        e.stopPropagation()
        setIsShownR1(false)
        setIsShownR2(false)
        setIsShownR3(false)
        setIsShownR4(false)
        setIsShownR5(false)
        setIsShownY1(false)
        setIsShownY2(false)
        setIsShownY3(false)
        setIsShownY4(false)
        setIsShownY5(false)
        setQuestion(item.question)
    }

    useEffect(() => {
        const interval = setInterval(() => {
            currentTime <= 0 ? clearInterval(interval) : setCurrentTime(currentTime - 1)
        }, 1000)
        return () => clearInterval(interval)
    },[currentTime])

    const handleClear = () => {
        setCurrentTime(0)
        setIsPending(false)
    }

    const handle5 = () => {
        setCurrentTime(5)
        setIsPending(false)
    }

    const handle30 = () => {
        setCurrentTime(30)
        setIsPending(false)
    }
    
    const handle60 = () => {
        setCurrentTime(60)
        setIsPending(false)
    }

    const calculateQuizzerValue = (item, quizzer) => {
        return scoreQuizzerQuestion(item, quizzer, division)
    }

    // (1, 'red', true)
    const calculateTeamScore = (question, team, total = false) => {
        let teamTotal = 0;
        if (total) {
            if (team === 'red') {
                quizTableData.forEach(item => {
                    teamTotal += calculateQuizzerValue(item, 'red1') + calculateQuizzerValue(item, 'red2') + calculateQuizzerValue(item, 'red3') + calculateQuizzerValue(item, 'red4') + calculateQuizzerValue(item, 'red5')
                })
            } else {
                quizTableData.forEach(item => {
                    teamTotal += calculateQuizzerValue(item, 'yellow1') + calculateQuizzerValue(item, 'yellow2') + calculateQuizzerValue(item, 'yellow3') + calculateQuizzerValue(item, 'yellow4') + calculateQuizzerValue(item, 'yellow5')
                })
            }
        } else {
            if (team === 'red') {
                quizTableData.forEach(item => {
                    if (item.question <= question) {
                        teamTotal += calculateQuizzerValue(item, 'red1') + calculateQuizzerValue(item, 'red2') + calculateQuizzerValue(item, 'red3') + calculateQuizzerValue(item, 'red4') + calculateQuizzerValue(item, 'red5')
                    }
                })
            } else {
                quizTableData.forEach(item => {
                    if (item.question <= question) {
                        teamTotal += calculateQuizzerValue(item, 'yellow1') + calculateQuizzerValue(item, 'yellow2') + calculateQuizzerValue(item, 'yellow3') + calculateQuizzerValue(item, 'yellow4') + calculateQuizzerValue(item, 'yellow5')
                    }
                })
            }
        }
        if(redBonusStart && team === 'red') {
            teamTotal += 10
        }
        if(yellowBonusStart && team === 'yellow') {
            teamTotal += 10
        }
        return teamTotal
    }

    const createQuizData = () => ({
        name: `${redName} vs ${yellowName}`,
        redName,
        yellowName,
        quizTableData,
        red1Name,
        red2Name,
        red3Name,
        red4Name,
        red5Name,
        yellow1Name,
        yellow2Name,
        yellow3Name,
        yellow4Name,
        yellow5Name,
        red1Id,
        red2Id,
        red3Id,
        red4Id,
        red5Id,
        yellow1Id,
        yellow2Id,
        yellow3Id,
        yellow4Id,
        yellow5Id,
        quizzerIds: [red1Id, red2Id, red3Id, red4Id, red5Id, yellow1Id, yellow2Id, yellow3Id, yellow4Id, yellow5Id],
        activeRedQuizzers,
        activeYellowQuizzers,
        rScore: calculateTeamScore(question, 'red', true),
        yScore: calculateTeamScore(question, 'yellow', true),
        division,
        notes,
        searchList
    })

    const currentQuizSnapshot = JSON.stringify(createQuizData())
    const hasUnsavedChanges = !showSetupModal && savedQuizSnapshot.current !== null && currentQuizSnapshot !== savedQuizSnapshot.current
    hasUnsavedChangesRef.current = hasUnsavedChanges

    useEffect(() => {
        if (showSetupModal) {
            savedQuizSnapshot.current = null
        } else if (savedQuizSnapshot.current === null) {
            savedQuizSnapshot.current = currentQuizSnapshot
        }
    }, [currentQuizSnapshot, showSetupModal])

    useEffect(() => {
        if (!hasUnsavedChanges || typeof navigator.block !== 'function') {
            return undefined
        }

        const unblock = navigator.block((transition) => {
            if (transition.location.pathname === location.pathname) {
                unblock()
                unblockNavigationRef.current = null
                transition.retry()
                setNavigationBlockKey(key => key + 1)
                return
            }
            setPendingLeave({ transition })
        })
        unblockNavigationRef.current = unblock

        return () => {
            unblock()
            if (unblockNavigationRef.current === unblock) {
                unblockNavigationRef.current = null
            }
        }
    }, [hasUnsavedChanges, location.pathname, navigationBlockKey, navigator])

    const confirmLeaveQuiz = () => {
        if (pendingLeave?.transition) {
            unblockNavigationRef.current?.()
            unblockNavigationRef.current = null
            pendingLeave.transition.retry()
        } else if (pendingLeave?.action === 'newQuiz') {
            handleNewQuiz()
        } else if (pendingLeave?.action === 'clearQuiz') {
            handleClearQuiz()
        }
        setPendingLeave(null)
    }

    const handleCheckboxChange = (event) => {
        // let value = event.target.checked
        let quizzer = event.target.id.split('-')[0]
        let answer = event.target.id.split('-')[1]
        let newQuizTableData = quizTableData.slice()
        if(answer === 'correct') {
            // Value variable checks what the checkbox was before clicking. It will equal what it now needs to be.
            let value = newQuizTableData[(question - 1)][quizzer].correct ? false : true
            newQuizTableData[(question - 1)][quizzer].correct = value;
            setQuizTableData(newQuizTableData)
            checkNumericalWinner()
            checkQuizOut(quizzer)
            if (newQuizTableData.filter(item => item[quizzer].correct == true).length > 7) {
                let newQuizTableData = quizTableData.slice()
                let value = newQuizTableData[question - 1][quizzer].quizOut ? false : true
                console.log(`the value is ${value}`)
                newQuizTableData[question - 1][quizzer].quizOut = value
                setQuizTableData(newQuizTableData, () => console.log(quizTableData))
            } else {
                let newQuizTableData = quizTableData.slice()
                newQuizTableData.forEach((item, index) => {
                newQuizTableData[index][quizzer].quizOut = false
                })
                setQuizTableData(newQuizTableData)
            }
            // If checkbox is now checked, do this.
            if(value) {
                addQuestionDecider()
                setQuestion(q => q + 1)
            }
        } else if (answer === 'error') {
            let value = newQuizTableData[(question - 1)][quizzer].error ? false : true
            newQuizTableData[(question - 1)][quizzer].error = value;
            setQuizTableData(newQuizTableData)
            checkNumericalWinner()
            checkQuizOut(quizzer)
            if(value) {
                addQuestionDecider()
                if(newQuizTableData[(question - 1)][quizzer].interruption === false) {
                    setQuestion(q => q + 1)
                }
            }
        } else if (answer === 'foul') {
            let value = newQuizTableData[(question - 1)][quizzer].foul ? false : true
            newQuizTableData[(question - 1)][quizzer].foul = value;
            setQuizTableData(newQuizTableData)
        } else {
            let value = newQuizTableData[(question - 1)][quizzer].interruption ? false : true
            newQuizTableData[(question - 1)][quizzer].interruption = value;
            setQuizTableData(newQuizTableData)
        }
    }

    const checkNumericalWinner = () => {
        let finalQuestion = (division === 'Intermediate' || division === 'Experienced') ? 20 : 15
        if (question === finalQuestion) {
            if (calculateTeamScore(question, 'red', true) !== calculateTeamScore(question, 'yellow', true)) {
                toast.info('We have a numerical winner!', toastOptions)
                return true
            } else {
                toast.info('It looks like we have a tie.', toastOptions)
                return false
            }
        }
    }

    const toastOptions = {
        position: 'bottom-right'
    }

    //check for quiz-out or error-out
    const checkQuizOut = (quizzer) => {
        let correctCount = 0
        let errorCount = 0
        let correctMax = (division === 'Intermediate' || division === 'Experienced') ? 8 : 6
        let errorMax = 5
        quizTableData.forEach(item => {
            if (item[quizzer].correct) {
                correctCount += 1
            }
            if (item[quizzer].error) {
                errorCount += 1
            }
        })
        if (correctCount >= correctMax) {
            toast.success(`${quizzer} has quizzed out!`, toastOptions)
            return {quizOut: true, errorOut: false}
        } else if (errorCount >= errorMax) {
            toast.error(`${quizzer} has errored out!`, toastOptions)
            return {quizOut: false, errorOut: true}
        } else {
            return 'No quiz or error out yet'
        }
    }

    const addQuestionDecider = (direction = 'plus') => {
        let newQuizTableData = quizTableData.slice()
        let newNotesData = notes.slice()
        let newSearchListData = searchList.slice()
        let finalQuestion = (division === 'Intermediate' || division === 'Experienced') ? 20 : 15
        let questionCount = newQuizTableData.length
        // console.log(`question:${question}, finalQuestions: ${finalQuestion}, questionCount: ${questionCount}, direction: ${direction}`)
        if(question >= finalQuestion && (question === questionCount) && direction == 'plus') {
            newNotesData.push(
                {
                    question: (question + 1),
                    note: ''
                }
            )
            newSearchListData.push('')
            newQuizTableData.push(
                {
                    question: (question + 1),
                    red1 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    red2 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    red3 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    red4 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    red5 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    yellow1 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    yellow2 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    yellow3 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    yellow4 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    },
                    yellow5 : {
                        interruption: false,
                        correct: false,
                        error: false,
                        foul: false,
                        quizOut: false
                    }
                }
            )
            console.log(newQuizTableData)
            setNotes(newNotesData)
            setSearchList(newSearchListData)
            setQuizTableData(newQuizTableData)
        }
    }

    const handleQuestionChange = (direction) => {
        setIsPending(false)
        addQuestionDecider(direction)
        if(direction === 'plus') {
            checkNumericalWinner()
            setQuestion(q => q + 1)
        } else {
            if(question > 1) {
                setQuestion(q => q - 1)
            }
        }
    }

    useEffect(() => {
        setIsPending(false)
        handleClear()
    }, [question])

    useEffect(() => {
        console.log('isPendingUpdate: ', isPending)
    },[isPending])

    const handleNameChange = (side, name) => {
        if (side === 'red') {
            setRedName(name)
        } else {
            setYellowName(name)
        }
    }

    const buzzerNames = useMemo(() => ({
        red1: red1Name,
        red2: red2Name,
        red3: red3Name,
        red4: red4Name,
        red5: red5Name,
        yellow1: yellow1Name,
        yellow2: yellow2Name,
        yellow3: yellow3Name,
        yellow4: yellow4Name,
        yellow5: yellow5Name
    }), [red1Name, red2Name, red3Name, red4Name, red5Name, yellow1Name, yellow2Name, yellow3Name, yellow4Name, yellow5Name])
    const buzzerRoster = useMemo(() => [...activeRedQuizzers, ...activeYellowQuizzers].map(key => ({
        key,
        label: `${key.startsWith('red') ? 'R' : 'Y'}${key.slice(-1)}`,
        name: buzzerNames[key],
        team: key.startsWith('red') ? 'red' : 'yellow'
    })), [activeRedQuizzers, activeYellowQuizzers, buzzerNames])

    const handleRemoteBuzz = ({seat}) => {
        applyAcceptedBuzzerBuzz({
            seat,
            controls: {
                red1: setIsShownR1,
                red2: setIsShownR2,
                red3: setIsShownR3,
                red4: setIsShownR4,
                red5: setIsShownR5,
                yellow1: setIsShownY1,
                yellow2: setIsShownY2,
                yellow3: setIsShownY3,
                yellow4: setIsShownY4,
                yellow5: setIsShownY5
            },
            closeAll: resetQuizzerIndicators,
            startTimer: handle30,
            setPending: setIsPending
        })
    }

    const buzzer = useQuizBuzzerHost({ roster: buzzerRoster, onBuzz: handleRemoteBuzz })
    const previousBuzzerQuestion = useRef(question)
    const { status: buzzerStatus, reopen: reopenBuzzer, stop: stopBuzzer } = buzzer

    useEffect(() => {
        if (previousBuzzerQuestion.current !== question) {
            previousBuzzerQuestion.current = question
            reopenBuzzer()
        }
    }, [question, reopenBuzzer])

    useEffect(() => {
        if (showSetupModal && buzzerStatus !== 'idle') {
            stopBuzzer()
        }
    }, [showSetupModal, buzzerStatus, stopBuzzer])

    const handleSaveQuiz = async () => {
        setIsSaving(true)
        const quiz = createQuizData()
        const quizSnapshot = JSON.stringify(quiz)

        try {
            const savedQuiz = isSaved
                ? await updateQuiz(quizId, quiz)
                : await createQuiz(quiz)

            setIsSaved(true)
            setQuizId(savedQuiz.id)
            savedQuizSnapshot.current = quizSnapshot
            toast.success('Your quiz has been saved.', toastOptions)
        } catch (error) {
            console.log(error)
            toast.error('There was an error saving your quiz. Please try again.', toastOptions)
        } finally {
            setIsSaving(false)
        }
    }

    const rosterProps = {
        redName, setRedName, yellowName, setYellowName,
        red1Name, setRed1Name, red2Name, setRed2Name, red3Name, setRed3Name, red4Name, setRed4Name, red5Name, setRed5Name,
        yellow1Name, setYellow1Name, yellow2Name, setYellow2Name, yellow3Name, setYellow3Name, yellow4Name, setYellow4Name, yellow5Name, setYellow5Name,
        red1Id, setRed1Id, red2Id, setRed2Id, red3Id, setRed3Id, red4Id, setRed4Id, red5Id, setRed5Id,
        yellow1Id, setYellow1Id, yellow2Id, setYellow2Id, yellow3Id, setYellow3Id, yellow4Id, setYellow4Id, yellow5Id, setYellow5Id
    }

    return (
        <ActiveLineupContext.Provider value={{activeRedQuizzers, setActiveRedQuizzers, activeYellowQuizzers, setActiveYellowQuizzers, teamConfirmed, setTeamConfirmed}}>
        <div className='scorekeep-container'>
            <Modal show={Boolean(pendingLeave)} centered backdrop='static' keyboard={false}>
                <Modal.Header>
                    <Modal.Title>Unsaved quiz</Modal.Title>
                </Modal.Header>
                <Modal.Body>Are you sure you want to leave this quiz without saving?</Modal.Body>
                <Modal.Footer>
                    <button type='button' className='secondary-button' onClick={() => setPendingLeave(null)}>No</button>
                    <button type='button' className='primary-button' onClick={confirmLeaveQuiz}>Yes</button>
                </Modal.Footer>
            </Modal>
            <ScoresheetSetupModal {...rosterProps} showSetupModal={showSetupModal} setShowSetupModal={setShowSetupModal} division={division} setDivision={setDivision} />
            {!showSetupModal && <>
            <ToolBar division={division} setDivision={setDivision} isSaving={isSaving} handleNewQuiz={requestNewQuiz} handleClearQuiz={requestClearQuiz} handleSaveQuiz={handleSaveQuiz} buzzerStatus={buzzer.status} enableBuzzer={buzzer.enable} stopBuzzer={buzzer.stop} redName={redName} setRedName={setRedName} yellowName={yellowName} setYellowName={setYellowName} red1Name={red1Name} setRed1Name={setRed1Name} red2Name={red2Name} setRed2Name={setRed2Name} red3Name={red3Name} setRed3Name={setRed3Name} red4Name={red4Name} setRed4Name={setRed4Name} red5Name={red5Name} setRed5Name={setRed5Name} yellow1Name={yellow1Name} setYellow1Name={setYellow1Name} yellow2Name={yellow2Name} setYellow2Name={setYellow2Name} yellow3Name={yellow3Name} setYellow3Name={setYellow3Name} yellow4Name={yellow4Name} setYellow4Name={setYellow4Name} yellow5Name={yellow5Name} setYellow5Name={setYellow5Name} red1Id={red1Id} setRed1Id={setRed1Id} red2Id={red2Id} setRed2Id={setRed2Id} red3Id={red3Id} setRed3Id={setRed3Id} red4Id={red4Id} setRed4Id={setRed4Id} red5Id={red5Id} setRed5Id={setRed5Id} yellow1Id={yellow1Id} setYellow1Id={setYellow1Id} yellow2Id={yellow2Id} setYellow2Id={setYellow2Id} yellow3Id={yellow3Id} setYellow3Id={setYellow3Id} yellow4Id={yellow4Id} setYellow4Id={setYellow4Id} yellow5Id={yellow5Id} setYellow5Id={setYellow5Id} />
            <QuizBuzzerHost buzzer={buzzer} />
            <nav className='scorekeep-mobile-nav' aria-label='Scorekeeping views'>
                <button type='button' className={mobileView === 'scoring' ? 'is-active' : ''} aria-pressed={mobileView === 'scoring'} onClick={() => setMobileView('scoring')}>Scoring</button>
                <button type='button' className={mobileView === 'tools' ? 'is-active' : ''} aria-pressed={mobileView === 'tools'} onClick={() => setMobileView('tools')}>Tools</button>
            </nav>
            <div className='scorekeep-div' data-mobile-view={mobileView}>
                <div className='scoresheet-div'>
                    <ScoreBar rScore={calculateTeamScore(question, 'red', true)} yScore={calculateTeamScore(question, 'yellow', true)} handleCheckboxChange={handleCheckboxChange} handleNameChange={handleNameChange} quizTableData={quizTableData} question={question} handle30={handle30} handleClear={handleClear} onActionResolved={buzzer.reopen} onTeamAction={handleTeamAction} isPending={isPending} setIsPending={setIsPending} redName={redName} yellowName={yellowName} red1Name={red1Name} red2Name={red2Name} red3Name={red3Name} red4Name={red4Name} red5Name={red5Name} yellow1Name={yellow1Name} yellow2Name={yellow2Name} yellow3Name={yellow3Name} yellow4Name={yellow4Name} yellow5Name={yellow5Name} isShownR1={isShownR1} isShownR2={isShownR2} isShownR3={isShownR3} isShownR4={isShownR4} isShownR5={isShownR5} isShownY1={isShownY1} isShownY2={isShownY2} isShownY3={isShownY3} isShownY4={isShownY4} isShownY5={isShownY5} setIsShownR1={setIsShownR1} setIsShownR2={setIsShownR2} setIsShownR3={setIsShownR3} setIsShownR4={setIsShownR4} setIsShownR5={setIsShownR5} setIsShownY1={setIsShownY1} setIsShownY2={setIsShownY2} setIsShownY3={setIsShownY3} setIsShownY4={setIsShownY4} setIsShownY5={setIsShownY5} />
                    <ScoreTable ref={scoreTableRef} render={renderScoreTable} mobileView={mobileView} />
                </div>
                <div className='scoresheet-tools'>
                    <QuestionBar question={question} handleQuestionChange={handleQuestionChange} className='question-bar' isShownR1={isShownR1} isShownR2={isShownR2} isShownR3={isShownR3} isShownR4={isShownR4} isShownR5={isShownR5} isShownY1={isShownY1} isShownY2={isShownY2} isShownY3={isShownY3} isShownY4={isShownY4} isShownY5={isShownY5} setIsShownR1={setIsShownR1} setIsShownR2={setIsShownR2} setIsShownR3={setIsShownR3} setIsShownR4={setIsShownR4} setIsShownR5={setIsShownR5} setIsShownY1={setIsShownY1} setIsShownY2={setIsShownY2} setIsShownY3={setIsShownY3} setIsShownY4={setIsShownY4} setIsShownY5={setIsShownY5}/>
                    <TimeBar currentTime={currentTime} handleClear={handleClear} handle5={handle5} handle30={handle30} handle60={handle60}/>
                    <NotesBar question={question} notes={notes} setNotes={setNotes} />
                    <MaterialSearch division={division} question={question} searchList={searchList} setSearchList={setSearchList} viewOnly={false} />
                </div>
            </div>
            </>}
        </div>
        </ActiveLineupContext.Provider>
    )
}

export default Scorekeeper