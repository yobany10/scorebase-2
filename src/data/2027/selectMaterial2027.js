const selectMaterial2027 = (source, verseRangesByChapter) =>
  source
    .map((book) => {
      const chapters = book.chapters.reduce((selectedChapters, chapter) => {
        const verseRange = verseRangesByChapter[chapter.chapter]

        if (!verseRange) {
          return selectedChapters
        }

        const [firstVerse, lastVerse] = verseRange
        const verses = chapter.verses.filter(({ verse }) => {
          const verseNumber = Number(verse)
          return verseNumber >= firstVerse && verseNumber <= lastVerse
        })

        if (verses.length > 0) {
          selectedChapters.push({ ...chapter, verses })
        }

        return selectedChapters
      }, [])

      return { ...book, chapters }
    })
    .filter((book) => book.chapters.length > 0)

export { selectMaterial2027 }