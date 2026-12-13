# Sơ đồ Tuần tự (Sequence Diagrams) — Các Luồng Nghiệp vụ Chính

## 1. Luồng Giám sát Tập trung Camera AI & Tính Chỉ số Hài lòng (`Sindex`)

```mermaid
sequenceDiagram
    actor HV as Học viên (Browser)
    participant SDK as AI-SDK (MediaPipe)
    participant BE as Spring Boot (:8080)
    participant AI as Engagement AI (:8001)
    participant DB as PostgreSQL

    HV->>BE: POST /api/v1/sessions (JWT)
    BE->>DB: INSERT study_sessions
    BE-->>HV: 201 Created (sessionId)

    loop Mỗi frame / cửa sổ 10s (xử lý cục bộ)
        HV->>SDK: Khung hình webcam
        SDK->>SDK: Tính Head Pose (POSIT), EAR, Valence (Blendshapes)
        SDK-->>HV: Cập nhật điểm tập trung & cảnh báo sao nhãng
    end

    HV->>BE: POST /api/v1/sessions/{id}/engagement (focusScore, eFaceScore, events)
    BE->>DB: UPDATE study_sessions & INSERT attention_events (>5s)
    BE-->>HV: 200 OK

    HV->>BE: POST /api/v1/sessions/{id}/feedback (stars, comment, eFaceScore, expressionWindows)
    BE->>AI: POST /v1/satisfaction (Header X-API-Key)
    AI->>AI: PhoBERT phân tích sắc thái (Etext) + tính Sindex = 100*(0.3*Eface + 0.4*Etext + 0.3*Stars/5)
    AI-->>BE: sindex, level, sentiment, model
    BE->>DB: UPDATE study_sessions (satisfaction_index, sentiment_label, detected_aspects)
    BE-->>HV: SessionFeedbackResponse (Sindex + phân loại hài lòng)
```

## 2. Luồng Chấm điểm IELTS Speaking AI (Whisper ASR + Gemini LLM)

```mermaid
sequenceDiagram
    actor HV as Học viên
    participant BE as Spring Boot (:8080)
    participant DB as PostgreSQL
    participant ASR as Whisper ASR (:8000)
    participant LLM as Gemini LLM API

    HV->>BE: POST /api/v1/exercises/{id}/submit/speaking (multipart audio + JWT)
    BE->>BE: Kiểm tra định dạng & dung lượng file âm thanh
    BE->>DB: Transaction 1: Kiểm tra enrollment/maxAttempts -> INSERT user_submissions (status=GRADING)
    BE->>ASR: POST /transcribe (multipart audio + X-API-Key)
    ASR->>ASR: asyncio.to_thread(decode_audio + Whisper transcribe)
    ASR-->>BE: transcript + speech features (wpm, pause_count, duration)
    BE->>LLM: Chat prompt (<transcript>...</transcript> + 4 tiêu chí IELTS Speaking)
    LLM-->>BE: JSON điểm 4 tiêu chí (FC, LR, GRA, P) + nhận xét tiếng Việt
    BE->>DB: Transaction 2: UPDATE user_submissions (GRADED) + INSERT question_answers
    BE-->>HV: SpeakingSubmissionResultResponse (overallBand, criteria, transcript, improvements)
```

## 3. Luồng Tra từ điển AI không giữ Transaction DB

```mermaid
sequenceDiagram
    actor HV as Học viên
    participant BE as VocabServiceImpl
    participant DB as PostgreSQL
    participant LLM as Gemini LLM API

    HV->>BE: POST /api/v1/vocab/lookup (term, contextSentence, studySessionId)
    BE->>DB: Tx 1 (ngắn): Kiểm tra user/FK & cache hôm nay
    alt Trùng từ đã tra hôm nay
        BE->>DB: Tăng lookup_count & backfill context
        BE-->>HV: VocabLookupResponse (cached=true)
    else Chưa có trong cache
        Note over BE,LLM: KHÔNG giữ kết nối DB trong lúc gọi LLM
        BE->>LLM: Yêu cầu phân tích từ/idiom/IPA/nghĩa tiếng Việt dạng JSON
        LLM-->>BE: JSON kết quả từ điển
        BE->>DB: Tx 2 (ngắn): Lưu hoặc gộp canonical normalizedTerm vào vocab_lookups
        BE-->>HV: VocabLookupResponse (cached=false)
    end
```

## 4. Luồng Kiểm tra Hoàn thành Flashcard (Chống gian lận HMAC)

```mermaid
sequenceDiagram
    actor HV as Học viên
    participant BE as FlashcardService + QuizGenerator
    participant DB as PostgreSQL

    HV->>BE: GET /api/v1/flashcard-decks/{deckId}/quiz
    BE->>DB: Lấy danh sách flashcards của bộ thẻ
    BE->>BE: Sinh câu hỏi (optionKey ngẫu nhiên) + ký HMAC-SHA256 quizToken
    BE-->>HV: FlashcardQuizResponse (quizToken, questions)

    HV->>BE: POST /api/v1/flashcard-decks/{deckId}/quiz/submit (quizToken, items)
    BE->>BE: Xác thực chữ ký & hạn quizToken -> chấm theo đáp án & loại câu hỏi server đã phát
    BE->>DB: Cập nhật user_deck_progress, user_flashcard_progress (Spaced Repetition)
    opt Bộ thẻ thuộc khóa học (COURSE)
        BE->>DB: Tính lại enrollments.progress_percentage (bài học + bộ thẻ bắt buộc)
    end
    BE-->>HV: FlashcardQuizResultResponse (scorePct, passed, courseProgressPercentage)
```
