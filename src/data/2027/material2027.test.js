import { beginner2027 } from './beginner2027'
import { junior2027 } from './junior2027'
import { intermediate2027 } from './intermediate2027'
import { experienced2027 } from './experienced2027'

const countVerses = (material) => material.reduce(
  (total, book) => total + book.chapters.reduce(
    (bookTotal, chapter) => bookTotal + chapter.verses.length,
    0,
  ),
  0,
)

const verseNumbers = (material, chapterNumber) => {
  const chapter = material
    .flatMap((book) => book.chapters)
    .find((item) => item.chapter === String(chapterNumber))

  return chapter ? chapter.verses.map(({ verse }) => Number(verse)) : []
}

describe('2027 Psalm material', () => {
  it('matches the published division totals', () => {
    expect(countVerses(beginner2027)).toBe(192)
    expect(countVerses(junior2027)).toBe(288)
    expect(countVerses(intermediate2027)).toBe(429)
    expect(countVerses(experienced2027)).toBe(530)
  })

  it('preserves the beginner and junior verse-range boundaries', () => {
    expect(verseNumbers(beginner2027, 3)).toEqual([1, 2, 3, 4])
    expect(verseNumbers(beginner2027, 18)).toEqual(
      Array.from({ length: 21 }, (_, index) => index + 30),
    )
    expect(verseNumbers(junior2027, 139)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1),
    )
    expect(verseNumbers(intermediate2027, 139)).toEqual([])
  })
})