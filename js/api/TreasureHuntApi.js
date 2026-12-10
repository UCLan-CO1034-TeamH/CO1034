// import { get, postForObject } from "../utils/http"

const baseUrl = "https://codecyprus.org/th/api"

const fetchCurrentLeaderboard = "/leaderboard"

// function usePostForObject(endpoint, object, ...pathVariables) {
//     return postForObject(baseUrl + endpoint, object, ...pathVariables)
// }

const punctuactionMarks = [".", "!", "?"]

class TreasureHuntApiError extends Error {}
class TreasureHuntExpiredError extends TreasureHuntApiError {}

class TreasureHuntApiService {

    constructor(playerNameGetter, resolveHook = () => {}) {
        this.playerNameGetter = playerNameGetter
        this.resolveHook      = resolveHook
    }

    async useGet(endpoint, responseToContentMapper, ...pathVariables) {
        const response = await get(baseUrl + endpoint, ...pathVariables)
        if (response.status === "OK") {
            this.resolveHook()
            return responseToContentMapper(response)
        } else {
            if (response.errorMessages.some(message => /run out of time/i.test(message))) {
                throw new TreasureHuntExpiredError("Time ran out for this hunt.")
            }
            let sum = ""
            response.errorMessages.forEach((errorMessage, index) => {
                sum += punctuactionMarks.includes(errorMessage.at(-1)) ? 
                    errorMessage.slice(0, -1) : 
                    errorMessage
                sum += index < response.errorMessages.length - 1 ? "; " : "."
            });
            throw new TreasureHuntApiError(sum)
        }
    }

    getAvailableHunts() {
        return this.useGet(
            "/list",
            (response) => response.treasureHunts.map(huntObject => constructAvailableHunt(huntObject))
        )
    }

    joinHunt(huntId) {
        return this.useGet(
            "/start",
            (response) => new ActiveHunt(huntId, response.session, response.numOfQuestions),
            { name: "player",           value: this.playerNameGetter() },
            { name: "app",              value: "TreasurePleasure" },
            { name: "treasure-hunt-id", value: huntId }
        )
    }

    getCurrentQuestion(sessionId) {
        return this.useGet(
            "/question",
            (response) => new QuestionResponse(
                response.completed,
                new Question(
                    response.questionText,
                    response.questionType,
                    response.canBeSkipped,
                    response.requiresLocation,
                    response.currentQuestionIndex,
                    response.correctScore,
                    response.wrongScore,
                    response.skipScore
                ),
                response.numOfQuestions
            ),
            { name: "session", value: sessionId }
        )
    }

    sendAnswer(sessionId, answer) {
        return this.useGet(
            "/answer",
            response => new AnswerResponse(
                response.correct, 
                response.completed, 
                response.message, 
                response.scoreAdjustment
            ),
            { name: "session", value: sessionId },
            { name: "answer",  value: answer }
        )
    }

    shareLocation(sessionId, latitude, longitude) {
        return this.useGet(
            "/location",
            response => {
                const message = typeof response.message === "string" ? response.message.trim() : ""
                // The location endpoint returns OK even when it ignores an update.
                if (/^Added location\b/i.test(message)) {
                    return null
                }
                if (/^Ignored update\b/i.test(message)) {
                    throw new TreasureHuntApiError(
                        "The server ignored your location update. Wait at least 30 seconds from your last accepted update, then submit again."
                    )
                }
                throw new TreasureHuntApiError("The server did not confirm your location. Please try submitting again.")
            },
            { name: "session",   value: sessionId },
            { name: "latitude",  value: latitude },
            { name: "longitude", value: longitude }
        )
    }

    skipCurrentQuestion(sessionId) {
        return this.useGet(
            "/skip",
            response => new SkipResponse(
                response.completed, 
                response.message, 
                response.scoreAdjustment
            ),
            { name: "session", value: sessionId }
        )
    }

    getCurrentScore(sessionId) {
        return this.useGet(
            "/score",
            response => new ScoreResponse(
                response.completed,
                response.finished,
                response.score
            ),
            { name: "session", value: sessionId }
        )
    }

    fetchCurrentLeaderboardUsingSession(sessionId, sorted = false, limit = undefined) {
        return this.useGet(
            "/leaderboard",
            response => response,
            { name: "session", value: sessionId },
            { name: "sorted",  value: sorted },
            { name: "limit",   value: sorted ? limit : undefined }
        )
    }

    fetchCurrentLeaderboardUsingHunt(huntId, sorted = false, limit = undefined) {
        return this.useGet(
            "/leaderboard",
            response => response,
            { name: "treasure-hunt-id", value: huntId },
            { name: "sorted",           value: sorted },
            { name: "limit",            value: sorted ? limit : undefined }
        )
    }

}
