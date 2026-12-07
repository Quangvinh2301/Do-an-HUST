import type {
  DifficultyLevel,
  FlashcardDeckDetail,
  FlashcardDeckSummary,
  FlashcardItem,
  FlashcardQuiz,
  FlashcardQuizQuestion,
  FlashcardQuizResult,
  FlashcardRating,
  FlashcardTopicSummary,
  SaveFlashcardDeckPayload,
  SaveFlashcardPayload,
} from '@/lib/types'

const MOCK_DECKS: FlashcardDeckSummary[] = [
  {
    id: 'mock-fc-env',
    title: 'Environment & Climate Action',
    description: 'Từ vựng học thuật chủ đề môi trường cho IELTS Writing & Speaking.',
    topic: 'Environment',
    difficultyLevel: 'INTERMEDIATE',
    scope: 'SYSTEM',
    ownerId: 'u-teacher-1',
    ownerName: 'Giảng viên IELTS',
    courseId: null,
    sectionId: null,
    passThreshold: 80,
    mandatory: false,
    published: true,
    ordering: 1,
    cardCount: 2,
    studiedCards: 0,
    masteredCards: 0,
    completed: false,
    bestScorePct: null,
  },
  {
    id: 'mock-fc-personal',
    title: 'Từ vựng Reading cá nhân',
    description: 'Bộ thẻ tự tạo để ôn tập từ hay nhầm.',
    topic: 'Personal',
    difficultyLevel: 'INTERMEDIATE',
    scope: 'PERSONAL',
    ownerId: 'u-student-1',
    ownerName: 'Học viên Demo',
    courseId: null,
    sectionId: null,
    passThreshold: 80,
    mandatory: false,
    published: true,
    ordering: 1,
    cardCount: 2,
    studiedCards: 0,
    masteredCards: 0,
    completed: false,
    bestScorePct: null,
  },
]

const MOCK_CARDS: Record<string, FlashcardItem[]> = {
  'mock-fc-env': [
    {
      id: 'mock-card-1',
      deckId: 'mock-fc-env',
      frontText: 'sustainable',
      phonetic: '/səˈsteɪ.nə.bəl/',
      partOfSpeech: 'adj',
      backMeaning: 'bền vững, duy trì lâu dài',
      exampleSentence: 'Cities should invest in sustainable urban transport.',
      ordering: 1,
      masteryStatus: 'NEW',
      boxLevel: 0,
      reviewCount: 0,
    },
    {
      id: 'mock-card-2',
      deckId: 'mock-fc-env',
      frontText: 'mitigate',
      phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
      partOfSpeech: 'verb',
      backMeaning: 'giảm nhẹ tác động xấu',
      exampleSentence: 'Planting trees can help mitigate climate risks.',
      ordering: 2,
      masteryStatus: 'NEW',
      boxLevel: 0,
      reviewCount: 0,
    },
  ],
  'mock-fc-personal': [
    {
      id: 'mock-card-3',
      deckId: 'mock-card-personal',
      frontText: 'resilience',
      phonetic: '/rɪˈzɪl.jəns/',
      partOfSpeech: 'noun',
      backMeaning: 'khả năng phục hồi',
      exampleSentence: 'Ecosystems show strong resilience over time.',
      ordering: 1,
      masteryStatus: 'NEW',
      boxLevel: 0,
      reviewCount: 0,
    },
    {
      id: 'mock-card-4',
      deckId: 'mock-card-personal',
      frontText: 'indigenous',
      phonetic: '/ɪnˈdɪdʒ.ɪ.nəs/',
      partOfSpeech: 'adj',
      backMeaning: 'bản địa, địa phương',
      exampleSentence: 'The study respects indigenous traditions.',
      ordering: 2,
      masteryStatus: 'NEW',
      boxLevel: 0,
      reviewCount: 0,
    },
  ],
}

export const mockFlashcards = {
  listTopics(): FlashcardTopicSummary[] {
    const map = new Map<string, FlashcardTopicSummary>()
    for (const d of MOCK_DECKS.filter((x) => x.scope === 'SYSTEM')) {
      const cur = map.get(d.topic) ?? { topic: d.topic, deckCount: 0, cardCount: 0 }
      cur.deckCount += 1
      cur.cardCount += (MOCK_CARDS[d.id] ?? []).length
      map.set(d.topic, cur)
    }
    return Array.from(map.values())
  },
  listDecks(tab: string, topic?: string, difficulty?: DifficultyLevel): FlashcardDeckSummary[] {
    return MOCK_DECKS.filter((d) =>
      tab === 'my' ? d.scope === 'PERSONAL' : d.scope === 'SYSTEM',
    )
      .filter((d) => !topic || d.topic.toLowerCase() === topic.toLowerCase())
      .filter((d) => !difficulty || d.difficultyLevel === difficulty)
      .map((d) => ({ ...d, cardCount: (MOCK_CARDS[d.id] ?? []).length }))
  },
  listCourseDecks(courseId: string, sectionId?: string): FlashcardDeckSummary[] {
    return MOCK_DECKS.filter((d) => d.scope === 'COURSE' && d.courseId === courseId)
      .filter((d) => !sectionId || d.sectionId === sectionId)
      .map((d) => ({ ...d, cardCount: (MOCK_CARDS[d.id] ?? []).length }))
  },
  listManageDecks(): FlashcardDeckSummary[] {
    return MOCK_DECKS.filter((d) => d.scope !== 'PERSONAL').map((d) => ({
      ...d,
      cardCount: (MOCK_CARDS[d.id] ?? []).length,
    }))
  },
  getDeckDetail(deckId: string): FlashcardDeckDetail {
    const deck = MOCK_DECKS.find((d) => d.id === deckId) ?? MOCK_DECKS[0]
    const cards = MOCK_CARDS[deck.id] ?? []
    return { deck: { ...deck, cardCount: cards.length }, cards }
  },
  createDeck(payload: SaveFlashcardDeckPayload, scope: 'SYSTEM' | 'COURSE' | 'PERSONAL'): FlashcardDeckSummary {
    const id = `mock-fc-${Date.now()}`
    const deck: FlashcardDeckSummary = {
      id,
      title: payload.title,
      description: payload.description ?? null,
      topic: payload.topic || (scope === 'PERSONAL' ? 'Personal' : 'General'),
      difficultyLevel: payload.difficultyLevel ?? 'INTERMEDIATE',
      scope,
      ownerId: 'mock-user',
      ownerName: 'Demo User',
      courseId: payload.courseId ?? null,
      sectionId: payload.sectionId ?? null,
      passThreshold: payload.passThreshold ?? 80,
      mandatory: Boolean(payload.mandatory),
      published: payload.published ?? true,
      ordering: payload.ordering ?? 0,
      cardCount: 0,
      studiedCards: 0,
      masteredCards: 0,
      completed: false,
      bestScorePct: null,
    }
    MOCK_DECKS.unshift(deck)
    MOCK_CARDS[id] = []
    return deck
  },
  updateDeck(deckId: string, payload: SaveFlashcardDeckPayload): FlashcardDeckSummary {
    const target = MOCK_DECKS.find((d) => d.id === deckId) ?? MOCK_DECKS[0]
    target.title = payload.title
    target.description = payload.description ?? null
    if (payload.topic) target.topic = payload.topic
    if (payload.difficultyLevel) target.difficultyLevel = payload.difficultyLevel
    if (payload.passThreshold != null) target.passThreshold = payload.passThreshold
    if (payload.mandatory != null) target.mandatory = payload.mandatory
    if (payload.published != null) target.published = payload.published
    return target
  },
  deleteDeck(deckId: string) {
    const idx = MOCK_DECKS.findIndex((d) => d.id === deckId)
    if (idx >= 0) MOCK_DECKS.splice(idx, 1)
  },
  createCard(deckId: string, payload: SaveFlashcardPayload): FlashcardItem {
    const list = MOCK_CARDS[deckId] ?? (MOCK_CARDS[deckId] = [])
    const item: FlashcardItem = {
      id: `mock-card-${Date.now()}-${Math.random()}`,
      deckId,
      frontText: payload.frontText,
      phonetic: payload.phonetic ?? null,
      partOfSpeech: payload.partOfSpeech ?? null,
      backMeaning: payload.backMeaning,
      exampleSentence: payload.exampleSentence ?? null,
      ordering: payload.ordering ?? list.length + 1,
      masteryStatus: 'NEW',
      boxLevel: 0,
      reviewCount: 0,
    }
    list.push(item)
    return item
  },
  updateCard(deckId: string, cardId: string, payload: SaveFlashcardPayload): FlashcardItem {
    const list = MOCK_CARDS[deckId] ?? []
    const card = list.find((c) => c.id === cardId) ?? list[0]
    card.frontText = payload.frontText
    card.phonetic = payload.phonetic ?? null
    card.partOfSpeech = payload.partOfSpeech ?? null
    card.backMeaning = payload.backMeaning
    card.exampleSentence = payload.exampleSentence ?? null
    return card
  },
  deleteCard(deckId: string, cardId: string) {
    const list = MOCK_CARDS[deckId]
    if (!list) return
    const idx = list.findIndex((c) => c.id === cardId)
    if (idx >= 0) list.splice(idx, 1)
  },
  rateCard(deckId: string, cardId: string, rating: FlashcardRating): FlashcardItem {
    const list = MOCK_CARDS[deckId] ?? []
    const card = list.find((c) => c.id === cardId) ?? list[0]
    card.reviewCount += 1
    card.masteryStatus = rating === 'EASY' || rating === 'GOOD' ? 'MASTERED' : 'LEARNING'
    return card
  },
  generateQuiz(deckId: string): FlashcardQuiz {
    const deck = MOCK_DECKS.find((d) => d.id === deckId) ?? MOCK_DECKS[0]
    const cards = MOCK_CARDS[deck.id] ?? []
    const questions: FlashcardQuizQuestion[] = cards.map((c, idx) =>
      idx % 2 === 0
        ? {
            cardId: c.id,
            questionType: 'PRONUNCIATION_MC',
            prompt: 'Chọn phiên âm và loại từ phù hợp với nghĩa tiếng Việt sau:',
            maskedSentence: null,
            vietnameseHint: c.backMeaning,
            posHint: null,
            phoneticHint: null,
            options: [
              {
                optionKey: c.id,
                label: `${c.phonetic || c.frontText} (${c.partOfSpeech || 'word'})`,
                speakWord: c.frontText,
              },
              { optionKey: 'd1', label: '/juːˈbɪk.wɪ.təs/ (adj)', speakWord: 'ubiquitous' },
              { optionKey: 'd2', label: '/kəˈrɪk.jə.ləm/ (noun)', speakWord: 'curriculum' },
              { optionKey: 'd3', label: '/ˈflʌk.tʃu.eɪt/ (verb)', speakWord: 'fluctuate' },
            ],
          }
        : {
            cardId: c.id,
            questionType: 'FILL_BLANK',
            prompt: 'Điền từ tiếng Anh thích hợp vào chỗ trống:',
            maskedSentence: c.exampleSentence
              ? c.exampleSentence.replace(new RegExp(c.frontText, 'i'), '_______')
              : null,
            vietnameseHint: c.backMeaning,
            posHint: c.partOfSpeech,
            phoneticHint: c.phonetic,
            options: [],
          },
    )
    return { deckId: deck.id, deckTitle: deck.title, passThreshold: deck.passThreshold, questions }
  },
  submitQuiz(
    deckId: string,
    items: { cardId: string; questionType: 'PRONUNCIATION_MC' | 'FILL_BLANK'; answer: string }[],
  ): FlashcardQuizResult {
    const deck = MOCK_DECKS.find((d) => d.id === deckId) ?? MOCK_DECKS[0]
    const cards = MOCK_CARDS[deck.id] ?? []
    const details = items.map((it) => {
      const card = cards.find((c) => c.id === it.cardId) ?? cards[0]
      const ok =
        it.questionType === 'PRONUNCIATION_MC'
          ? it.answer === card.id
          : it.answer.trim().toLowerCase() === card.frontText.trim().toLowerCase()
      let userAnswer = it.answer
      if (it.questionType === 'PRONUNCIATION_MC') {
        const chosen = cards.find((c) => c.id === it.answer)
        if (chosen) {
          userAnswer = `${chosen.phonetic || chosen.frontText} (${chosen.partOfSpeech || 'word'}) — ${chosen.frontText}`
        } else if (it.answer === 'd1') {
          userAnswer = '/juːˈbɪk.wɪ.təs/ (adj) — ubiquitous'
        } else if (it.answer === 'd2') {
          userAnswer = '/kəˈrɪk.jə.ləm/ (noun) — curriculum'
        } else if (it.answer === 'd3') {
          userAnswer = '/ˈflʌk.tʃu.eɪt/ (verb) — fluctuate'
        }
      }
      return {
        cardId: card.id,
        questionType: it.questionType,
        word: card.frontText,
        phonetic: card.phonetic,
        backMeaning: card.backMeaning,
        correct: ok,
        userAnswer,
        correctAnswer:
          it.questionType === 'PRONUNCIATION_MC'
            ? `${card.phonetic || card.frontText} (${card.partOfSpeech || 'word'}) — ${card.frontText}`
            : card.frontText,
      }
    })
    const correctCount = details.filter((d) => d.correct).length
    const scorePct = Math.round((correctCount * 10000) / Math.max(1, details.length)) / 100
    const passed = scorePct >= deck.passThreshold
    if (passed) deck.completed = true
    deck.bestScorePct = Math.max(deck.bestScorePct ?? 0, scorePct)
    return {
      deckId: deck.id,
      correctCount,
      totalQuestions: details.length,
      scorePct,
      passThreshold: deck.passThreshold,
      passed,
      deckCompleted: deck.completed,
      courseProgressPercentage: null,
      details,
    }
  },
}
