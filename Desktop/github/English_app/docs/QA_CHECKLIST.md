# QA Checklist — Beta Release

Manual test checklist for external beta (5–20 users).
Check each item on both **desktop** (Chrome) and **mobile** (iOS Safari / Android Chrome).

---

## Auth

- [ ] Sign-up with email creates account and redirects to dashboard
- [ ] Confirmation email arrives (or skip if magic link disabled)
- [ ] Sign-in with correct credentials works
- [ ] Sign-in with wrong password shows error (no crash)
- [ ] Sign-out button (top of dashboard) logs out and redirects to `/auth/login`
- [ ] Direct URL access to `/session/setup` while logged-out redirects to login

---

## Session Setup

- [ ] Skill selector: Speaking / Listening toggle works
- [ ] Mode selector: opinion / small_talk / meeting / story visible for Speaking
- [ ] Mode selector: hidden for Listening
- [ ] AI assist / Self-check toggle works
- [ ] If `ANTHROPIC_API_KEY` absent: AI button disabled, Self-check auto-selected, warning shown
- [ ] Topic suggestion chips populate textarea on click
- [ ] "Generate material" button visible for Listening when topic has text and AI is available
- [ ] Generate material: success → textarea fills with dialogue
- [ ] Generate material: AI failure → red error message shown below textarea (no crash)
- [ ] "Start session" disabled when topic empty
- [ ] Session created and navigates to `/session/{id}`

---

## Speaking Session — AI mode

- [ ] Step 1 (Output): textarea accepts input; "Submit" calls AI
- [ ] Loading message "Correcting your English..." shown during step 2
- [ ] Loading message "Extracting useful chunks..." shown after correction
- [ ] Step 3 (Correction): diff highlight shows additions/deletions
- [ ] Step 3: chunks list displayed with phrase + usage
- [ ] Step 4 (Reproduce): textarea present; "Submit" calls AI evaluate
- [ ] Loading message "Evaluating your response..." shown during step 6
- [ ] Step 7: AI eval result shown (score, feedback, weak points)
- [ ] Step 7: JP note textarea present; saved on finish
- [ ] Session completes → navigates to Mini Test page

---

## Speaking Session — Self-check mode

- [ ] Step 3 (SelfCheckStep): shows example correction area; no AI call
- [ ] Step 7 (SelfEvalStep): checklist; manual score; no AI call
- [ ] Session completes → navigates to Mini Test page

---

## Speaking Session — AI error handling

- [ ] Simulate correction failure: ErrorBanner shown with "再試行する" + "Self-checkで続ける"
- [ ] "再試行する": clears error, retries AI call
- [ ] "Self-checkで続ける": skips to step 3 (SelfCheckStep shown)
- [ ] Simulate reproduce-eval failure: ErrorBanner shown with "自分で評価する"
- [ ] "自分で評価する": skips to step 7 (SelfEvalStep shown)
- [ ] Reload mid-session: resumes at correct step via localStorage

---

## Listening Session — AI mode

- [ ] Step 1 (Material): dialogue displayed correctly
- [ ] Step 2 (Topic write): saves on Next
- [ ] Step 3 (Function identify): checkboxes + phrase inputs work
- [ ] Step 4 (Chunks): textarea saves on Next
- [ ] Step 5 (Summary): word count shown; "Submit" calls AI evaluate
- [ ] Loading message "Evaluating your summary..." shown
- [ ] Step 6: feedback, score, tomorrow's focus displayed
- [ ] Step 6: JP note textarea; saved on "Save & finish"
- [ ] Session completes → navigates to review log

---

## Listening Session — Self-check mode

- [ ] Step 6: `SummaryEvalManualStep` shown; 4-item checklist
- [ ] JP note textarea present
- [ ] "Save & finish" completes session

---

## Listening Session — AI error handling

- [ ] Simulate evaluate failure: ErrorBanner shown with "再試行する" + "自分で評価する"
- [ ] "自分で評価する": shows `SummaryEvalManualStep` (skipAIEval path)
- [ ] Reload mid-session: resumes correctly

---

## Mini Test (Speaking sessions only)

- [ ] Test page loads and shows 3 questions
- [ ] If question generation fails: error message shown; no crash
- [ ] Answers required before "Submit test" enabled
- [ ] Submit calls AI evaluate; loading spinner shown
- [ ] If evaluate fails: error with retry button shown; no crash
- [ ] On success: result screen shows score, feedback, per-question breakdown
- [ ] Redirects to review log after ~3s
- [ ] "Go to review log" manual button works

---

## Review Log

- [ ] Log list at `/log` shows completed sessions
- [ ] Log detail shows topic, chunks, feedback, weak points, JP note (if set)
- [ ] "Retry same topic" navigates to setup with pre-filled skill/mode/topic
- [ ] Weak point tags displayed correctly

---

## Dashboard

- [ ] Active sessions listed with resume links
- [ ] Completed count shown
- [ ] "New Session" link works
- [ ] Logout button present and functional

---

## Mobile-specific

- [ ] All textareas are usable on mobile keyboard (no layout shift)
- [ ] Buttons are tap-friendly (min 44px height)
- [ ] Progress bar fits on narrow screens
- [ ] Error banners readable on small screens
- [ ] No horizontal overflow / unintended scroll

---

## AI failure messages — all routes

| Route | Trigger | Expected |
|---|---|---|
| `/api/ai/correct` | Rate limit / timeout | 429/504 with retryable error in banner |
| `/api/ai/chunks` | Same | Same |
| `/api/ai/evaluate` | Same | Same |
| `/api/ai/material` | Same | genError shown below Generate button |
| `/api/ai/test` generate | Same | initError shown; test form hidden |
| `/api/ai/test` evaluate | Same | submitError shown with retry button |
