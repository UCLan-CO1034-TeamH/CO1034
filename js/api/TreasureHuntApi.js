// import { get, postForObject } from "../utils/http"

const baseUrl = "https://codecyprus.org/th/api"

const fetchCurrentLeaderboard = "/leaderboard"

// function usePostForObject(endpoint, object, ...pathVariables) {
//     return postForObject(baseUrl + endpoint, object, ...pathVariables)
// }

class TreasureHuntApiService {

    constructor(playerNameGetter, resolveHook) {
        this.playerNameGetter = playerNameGetter
        this.resolveHook      = resolveHook
    }

    async useGet(endpoint, responseToContentMapper, ...pathVariables) {
        const response = await get(baseUrl + endpoint, ...pathVariables)
        if (response.status === "OK") {
            this.resolveHook()
            return responseToContentMapper(response)
        } else {
            let sum = ""
            response.errorMessages.forEach((errorMessage, index) => {
                sum += errorMessage
                sum += index < response.errorMessages.length - 1 ? "; " : "."
            });
            throw new Error(sum)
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

    getNextQuestion(sessionId) {
        return this.useGet(
            "/question",
            (response) => new Question(
                response.completed,
                response.questionText,
                response.questionType,
                response.canBeSkipped,
                response.requiresLocation,
                response.currentQuestionIndex,
                response.correctScore,
                response.wrongScore,
                response.skipScore
            ),
            { name: "session", value: sessionId }
        )
    }

    sendAnswer(sessionId, answer) {
        return this.useGet(
            "/answer",
            (response) => new AnswerResponse(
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
            { name: "session",   value: sessionId },
            { name: "latitude",  value: latitude },
            { name: "longitude", value: longitude }
        )
    }

    skipCurrentQuestion(sessionId) {
        return this.useGet(
            "/skip",
            { name: "session", value: sessionId }
        )
    }

    getCurrentScore(sessionId) {
        return this.useGet(
            "/score",
            { name: "session", value: sessionId }
        )
    }

    fetchCurrentLeaderboardUsingSession(sessionId, sorted = false, limit = undefined) {
        return this.useGet(
            fetchCurrentLeaderboard,
            { name: "session", value: sessionId },
            { name: "sorted",  value: sorted },
            { name: "limit",   value: sorted ? limit : undefined }
        )
    }

    fetchCurrentLeaderboardUsingHunt(huntId, sorted = false, limit = undefined) {
        return this.useGet(
            fetchCurrentLeaderboard,
            { name: "treasure-hunt-id", value: huntId },
            { name: "sorted",           value: sorted },
            { name: "limit",            value: sorted ? limit : undefined }
        )
    }

}