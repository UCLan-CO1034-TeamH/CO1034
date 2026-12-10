class SessionService {

    constructor(huntApiService, sessionId) {
        this.huntApiService = huntApiService
        this.sessionId = sessionId
    }

    getCurrentQuestion() {
        return this.huntApiService.getCurrentQuestion(this.sessionId)
    }

    sendAnswer(answer) {
        return this.huntApiService.sendAnswer(this.sessionId, answer)
    }

    shareLocation(latitude, longitude) {
        return this.huntApiService.shareLocation(this.sessionId, latitude, longitude)
    }

    skipCurrentQuestion() {
        return this.huntApiService.skipCurrentQuestion(this.sessionId)
    }

    getCurrentScore() {
        return this.huntApiService.getCurrentScore(this.sessionId)
    }

    fetchCurrentLeaderboard(sorted = false, limit = undefined) {
        return this.huntApiService.fetchCurrentLeaderboardUsingSession(this.sessionId, sorted, limit)
    }

}
