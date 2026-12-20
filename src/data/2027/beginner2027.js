import { experienced2027 } from './experienced2027'
import { selectMaterial2027 } from './selectMaterial2027'

const beginner2027 = selectMaterial2027(experienced2027, {
  '3': [1, 4],
  '5': [1, 12],
  '8': [1, 9],
  '14': [1, 7],
  '18': [30, 50],
  '19': [1, 14],
  '23': [1, 6],
  '24': [1, 10],
  '25': [1, 22],
  '27': [1, 14],
  '32': [1, 11],
  '34': [1, 22],
  '37': [1, 40],
})

export { beginner2027 }