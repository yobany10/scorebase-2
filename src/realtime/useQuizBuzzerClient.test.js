import { act, render, screen, waitFor } from '@testing-library/react'
import { useQuizBuzzerClient } from './useQuizBuzzerClient'
import { joinQuizBuzzerRoom } from './quizBuzzerRoom'

jest.mock('./quizBuzzerRoom', () => ({
  joinQuizBuzzerRoom: jest.fn()
}))

const ErrorProbe = () => {
  const buzzer = useQuizBuzzerClient('eyJyb29tSWQiOiJyb29tLTEiLCJwYXNzd29yZCI6InBhc3N3b3JkLTEifQ')

  return buzzer.error ? <p role='alert'>{buzzer.error}</p> : null
}

afterEach(() => {
  jest.restoreAllMocks()
})

test('logs technical connection errors and shows a generic message', async () => {
  const technicalError = new Error('could not connect to peer peer-1 after exchanging SDP; configure TURN via turnConfig or rtcConfig.iceServers')
  let roomOptions
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

  joinQuizBuzzerRoom.mockImplementation(options => {
    roomOptions = options
    return Promise.resolve({
      claimSeat: jest.fn(),
      buzz: jest.fn(),
      close: jest.fn().mockResolvedValue()
    })
  })

  render(<ErrorProbe />)
  await waitFor(() => expect(joinQuizBuzzerRoom).toHaveBeenCalledTimes(1))

  act(() => {
    roomOptions.onError(technicalError)
  })

  expect(screen.getByRole('alert')).toHaveTextContent('We encountered an error. Please try again later.')
  expect(screen.queryByText(technicalError.message)).not.toBeInTheDocument()
  expect(consoleError).toHaveBeenCalledWith('Unable to maintain the quiz buzzer connection.', technicalError)
})
