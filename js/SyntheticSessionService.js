const syntheticHuntKey = "syntheticHunt"
const syntheticHuntName = "Synthetic game — your attempts"

const syntheticQuestions = [
    ["True or false: The United States of America recognize God and Jesus Christ as the supreme authority of Human Affairs on Earth.", questionTypes.BOOLEAN, false],
    ["How many pages this website consists of?", questionTypes.INTEGER, 3],
    ["Which share of the module this project worth (between 0 and 1)?", questionTypes.DECIMAL_FRACTION, 0.8],
    [
        "Which chemical element is real?<br>A. Coronium<br>B. Einsteinium<br>C. Nebulium<br>D. Newtonium",
        questionTypes.SINGLE_CHOICE,
        "B"
    ],
    ["Why was 6 afraid of 7? Because 7 ___ 9.", questionTypes.TEXT, "ate"]
].map(([text, type, answer], index) => ({
    question: new Question(text, type, true, false, index, 10, -2, -5),
    answer
}))

class SyntheticSessionService {

    static start(player) {
        const state = this.readState()
        const number = state.nextAttemptNumber++
        state.current = { number, player, index: 0, score: 0, completionTime: 0 }
        this.saveState(state)
        return new SyntheticSessionService(number)
    }

    static resume() {
        const { current } = this.readState()
        return current ? new SyntheticSessionService(current.number) : null
    }

    static readState() {
        return JSON.parse(localStorage.getItem(syntheticHuntKey)) ??
            { current: null, attempts: [], nextAttemptNumber: 1 }
    }

    static saveState(state) {
        localStorage.setItem(syntheticHuntKey, JSON.stringify(state))
    }

    constructor(attemptNumber) {
        this.attemptNumber = attemptNumber
    }

    discard() {
        const state = SyntheticSessionService.readState()
        if (state.current?.number === this.attemptNumber) {
            state.current = null
            SyntheticSessionService.saveState(state)
        }
    }

    getAttempt(state) {
        if (state.current?.number !== this.attemptNumber) {
            throw new Error("This synthetic attempt is no longer active.")
        }
        return state.current
    }

    async getCurrentQuestion() {
        const attempt = this.getAttempt(SyntheticSessionService.readState())
        return new QuestionResponse(
            Boolean(attempt.completionTime),
            syntheticQuestions[attempt.index]?.question,
            syntheticQuestions.length
        )
    }

    async getCurrentScore() {
        const attempt = this.getAttempt(SyntheticSessionService.readState())
        return new ScoreResponse(Boolean(attempt.completionTime), false, attempt.score)
    }

    async sendAnswer(value) {
        const state = SyntheticSessionService.readState()
        const attempt = this.getAttempt(state)
        const item = syntheticQuestions[attempt.index]
        if (!item) {
            throw new Error("This synthetic attempt has already finished.")
        }

        const submitted = item.question.type === questionTypes.TEXT ? value.trim().toLowerCase() : value
        const correct = submitted === item.answer
        const adjustment = correct ? item.question.correctScore : item.question.wrongScore
        this.recordAction(state, attempt, adjustment, correct)
        return new AnswerResponse(correct, Boolean(attempt.completionTime), correct ? "Correct!" : "Try again.", adjustment)
    }

    async skipCurrentQuestion() {
        const state = SyntheticSessionService.readState()
        const attempt = this.getAttempt(state)
        const question = syntheticQuestions[attempt.index]?.question
        if (!question?.canBeSkipped) {
            throw new Error("This question cannot be skipped.")
        }

        this.recordAction(state, attempt, question.skipScore, true)
        return new SkipResponse(Boolean(attempt.completionTime), "Question skipped.", question.skipScore)
    }

    recordAction(state, attempt, adjustment, advance) {
        attempt.score += adjustment
        if (advance) {
            attempt.index++
        }
        if (attempt.index === syntheticQuestions.length) {
            attempt.completionTime = Date.now()
            state.attempts.push({
                player: `${attempt.player} (attempt ${attempt.number})`,
                score: attempt.score,
                completionTime: attempt.completionTime
            })
        }
        SyntheticSessionService.saveState(state)
    }

    async fetchCurrentLeaderboard(sorted = false, limit = undefined) {
        const { attempts } = SyntheticSessionService.readState()
        if (sorted) {
            attempts.sort((first, second) =>
                second.score - first.score || first.completionTime - second.completionTime
            )
        }
        return {
            treasureHuntName: syntheticHuntName,
            numOfPlayers: attempts.length,
            leaderboard: attempts.slice(0, limit)
        }
    }

}
