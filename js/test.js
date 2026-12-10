const testingApiUrl = "https://codecyprus.org/th/test-api"

const unitTests = [

    ["Hunt list maps server data", () => checkApiCall(
        "/list", {},
        { treasureHunts: [{ uuid: "hunt-1", name: "Practice hunt", startsOn: 1000 }] },
        async service => {
            const hunts = await service.getAvailableHunts()
            assertEqual(hunts.length, 1, "Number of hunts")
            assertEqual(hunts[0] instanceof AvailableHunt, true, "Hunt model")
            assertEqual(hunts[0].uuid, "hunt-1", "Hunt ID")
            assertEqual(hunts[0].name, "Practice hunt", "Hunt name")
            assertEqual(hunts[0].startsOn, 1000, "Start time")
        }
    )],

    ["Starting a hunt sends the player and hunt details", () => checkApiCall(
        "/start", { player: "Pat & Sam", app: "TreasurePleasure", "treasure-hunt-id": "hunt-1" },
        { session: "test-session", numOfQuestions: 5 },
        async service => {
            const hunt = await service.joinHunt("hunt-1")
            assertEqual(hunt instanceof ActiveHunt, true, "Active hunt model")
            assertEqual(hunt.uuid, "hunt-1", "Hunt ID")
            assertEqual(hunt.sessionId, "test-session", "Session ID")
            assertEqual(hunt.numberOfQuestions, 5, "Number of questions")
        }
    )],

    ["Question response preserves progress, answer type, rules and points", () => checkApiCall(
        "/question", { session: "test-session" },
        {
            completed: false,
            questionText: "Choose <b>one</b> answer.",
            questionType: "MCQ",
            canBeSkipped: false,
            requiresLocation: true,
            numOfQuestions: 5,
            currentQuestionIndex: 2,
            correctScore: 10,
            wrongScore: -3,
            skipScore: -5
        },
        async (service, session) => {
            const response = await session.getCurrentQuestion()
            assertEqual(response.completed, false, "Completion flag")
            assertEqual(response.numberOfQuestions, 5, "Number of questions")
            assertEqual(response.question.html, "Choose <b>one</b> answer.", "Question text")
            assertEqual(response.question.type, questionTypes.SINGLE_CHOICE, "Answer type")
            assertEqual(response.question.canBeSkipped, false, "Skip allowed")
            assertEqual(response.question.requiresLocation, true, "Location required")
            assertEqual(response.question.index, 2, "Question index")
            assertEqual(response.question.correctScore, 10, "Correct score adjustment")
            assertEqual(response.question.wrongScore, -3, "Wrong score adjustment")
            assertEqual(response.question.skipScore, -5, "Skip score adjustment")
        }
    )],

    ...[
        ["Boolean false", false, "false"],
        ["Integer zero", 0, "0"],
        ["Decimal", -2.3, "-2.3"],
        ["Multiple choice", "B", "B"],
        ["Text with spaces and punctuation", "Tea & biscuits?", "Tea & biscuits?"]
    ].map(([name, value, expected]) => [
        `${name} is sent as the expected answer string`, () => checkApiCall(
            "/answer", { session: "test-session", answer: expected },
            { correct: true, completed: true, message: "Correct!", scoreAdjustment: 10 },
            async (service, session) => {
                const response = await session.sendAnswer(value)
                assertEqual(response.correct, true, "Correct flag")
                assertEqual(response.completed, true, "Completion flag")
                assertEqual(response.message, "Correct!", "Feedback")
                assertEqual(response.scoreAdjustment, 10, "Score adjustment")
            }
        )
    ]),

    ["Wrong answers retain the retry message and negative score adjustment", () => checkApiCall(
        "/answer", { session: "test-session", answer: "A" },
        { correct: false, completed: false, message: "Try again.", scoreAdjustment: -3 },
        async (service, session) => {
            const response = await session.sendAnswer("A")
            assertEqual(response.correct, false, "Correct flag")
            assertEqual(response.completed, false, "Completion flag")
            assertEqual(response.message, "Try again.", "Feedback")
            assertEqual(response.scoreAdjustment, -3, "Score adjustment")
        }
    )],

    ["A skip response keeps its penalty", () => checkApiCall(
        "/skip", { session: "test-session" },
        { completed: false, message: "Question skipped.", scoreAdjustment: -5 },
        async (service, session) => {
            const response = await session.skipCurrentQuestion()
            assertEqual(response.completed, false, "Completion flag")
            assertEqual(response.message, "Question skipped.", "Feedback")
            assertEqual(response.scoreAdjustment, -5, "Skip penalty")
        }
    )],

    ["Location sends coordinates and accepts a confirmed update", () => checkApiCall(
        "/location", { session: "test-session", latitude: "0", longitude: "-33.05" },
        { message: "Added location (0.0, -33.05)" },
        async (service, session) => {
            assertEqual(await session.shareLocation(0, -33.05), null, "Location result")
        }
    )],

    ...[
        ["A rate-limited location update is rejected even with OK status",
            { message: "Ignored update as the previous update was less than 30 seconds earlier." },
            "The server ignored your location update."],
        ["A location update without confirmation is rejected", {},
            "The server did not confirm your location."]
    ].map(([name, response, expectedMessage]) => [
        name, () => checkApiCall(
            "/location", { session: "test-session", latitude: "0", longitude: "-33.05" }, response,
            async (service, session) => {
                try {
                    await session.shareLocation(0, -33.05)
                } catch (e) {
                    assertEqual(e instanceof TreasureHuntApiError, true, "Error type")
                    assertEqual(e.message.startsWith(expectedMessage), true, "Location error message")
                    return
                }
                throw new Error("Expected the location update to be rejected")
            }
        )
    ]),

    ["Score response distinguishes timeout from completion", () => checkApiCall(
        "/score", { session: "test-session" },
        { completed: false, finished: true, score: -3 },
        async (service, session) => {
            const response = await session.getCurrentScore()
            assertEqual(response.completed, false, "Completion flag")
            assertEqual(response.timeRunOut, true, "Timeout flag")
            assertEqual(response.score, -3, "Current score")
        }
    )],

    ["Sorted leaderboard includes the requested limit", () => checkApiCall(
        "/leaderboard", { session: "test-session", sorted: "true", limit: "5" },
        { numOfPlayers: 1, leaderboard: [{ player: "Pat", score: 10, completionTime: 0 }] },
        async (service, session) => {
            const response = await session.fetchCurrentLeaderboard(true, 5)
            assertEqual(response.numOfPlayers, 1, "Player count")
            assertEqual(response.leaderboard[0].player, "Pat", "Player name")
            assertEqual(response.leaderboard[0].score, 10, "Player score")
        }
    )],

    ["A hunt leaderboard can be fetched without a player session", () => checkApiCall(
        "/leaderboard", { "treasure-hunt-id": "hunt-1", sorted: "true", limit: "5" },
        { treasureHuntName: "Practice hunt", numOfPlayers: 1, leaderboard: [{ player: "Pat", score: 10 }] },
        async service => {
            const response = await service.fetchCurrentLeaderboardUsingHunt("hunt-1", true, 5)
            assertEqual(response.treasureHuntName, "Practice hunt", "Hunt name")
            assertEqual(response.leaderboard[0].player, "Pat", "Player name")
        }
    )],

    ["Empty leaderboard keeps its zero count and omits the unused limit", () => checkApiCall(
        "/leaderboard", { session: "test-session", sorted: "false" },
        { numOfPlayers: 0, leaderboard: [] },
        async (service, session) => {
            const response = await session.fetchCurrentLeaderboard(false, 5)
            assertEqual(response.numOfPlayers, 0, "Player count")
            assertEqual(response.leaderboard.length, 0, "Leaderboard length")
        }
    )],

    ["An expired session is distinguished from a retryable answer error", () => checkApiCall(
        "/answer", { session: "test-session", answer: "A" },
        { status: "ERROR", errorMessages: ["Finished session. The specified session has run out of time."] },
        async (service, session) => {
            try {
                await session.sendAnswer("A")
            } catch (e) {
                assertEqual(e instanceof TreasureHuntExpiredError, true, "Expired session error type")
                return
            }
            throw new Error("Expected the answer to be rejected")
        }
    )],

    ["API errors keep both messages and do not call the success hook", () => checkApiCall(
        "/start", { player: "Pat & Sam", app: "TreasurePleasure", "treasure-hunt-id": "hunt-1" },
        { status: "ERROR", errorMessages: ["Missing player!", "Missing app."] },
        async service => {
            try {
                await service.joinHunt("hunt-1")
            } catch (e) {
                assertEqual(e instanceof TreasureHuntApiError, true, "Error type")
                assertEqual(e.message, "Missing player; Missing app.", "Combined error text")
                return
            }
            throw new Error("Expected the API call to reject")
        }
    )]

]

const testingApiTests = [

    ...[0, 2].map(count => [
        `List returns ${count} practice hunts`, async () => {
            const response = await getTestingResponse("/list", { "number-of-ths": count })
            assertEqual(response.status, "OK", "List status")
            assertEqual(response.treasureHunts.length, count, "Number of hunts")
        }
    ]),

    ["Duplicate name returns an error", async () => {
        const response = await getTestingResponse("/start", { player: "PLAYER" })
        assertEqual(response.status, "ERROR", "Start status")
        assertEqual(response.errorMessages.some(message => message.includes("already in use")), true, "Duplicate-name message")
    }],

    ["Question returns the requested type and rules", async () => {
        const response = await getTestingResponse("/question", {
            "question-type": "MCQ",
            "can-be-skipped": true,
            "requires-location": true
        })
        assertEqual(response.status, "OK", "Question status")
        assertEqual(response.questionType, "MCQ", "Answer type")
        assertEqual(response.canBeSkipped, true, "Skip allowed")
        assertEqual(response.requiresLocation, true, "Location required")
    }],

    ["An expired answer returns a timeout error", async () => {
        const response = await getTestingResponse("/answer", { expired: true })
        assertEqual(response.status, "ERROR", "Answer status")
        assertEqual(response.errorMessages.some(message => message.includes("run out of time")), true, "Timeout message")
    }],

    ["Score can be negative in a completed hunt", async () => {
        const response = await getTestingResponse("/score", { score: -6, completed: true })
        assertEqual(response.status, "OK", "Score status")
        assertEqual(response.score, -6, "Current score")
        assertEqual(response.completed, true, "Completion flag")
    }],

    ["Leaderboard returns six players in descending score order", async () => {
        const response = await getTestingResponse("/leaderboard", { size: 6, sorted: true })
        assertEqual(response.status, "OK", "Leaderboard status")
        assertEqual(response.numOfPlayers, 6, "Player count")
        assertEqual(response.leaderboard.length, 6, "Leaderboard length")
        assertEqual(response.leaderboard.every((player, index, players) =>
            Number.isInteger(player.score) && (index === 0 || players[index - 1].score >= player.score)
        ), true, "Scores are integers in descending order")
    }]

]

function assertEqual(actual, expected, description) {
    if (actual !== expected) {
        throw new Error(`${description}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
    }
}

async function checkApiCall(endpoint, query, response, check) {
    const originalFetch = window.fetch
    const fixture = { status: "OK", ...response }
    let requestCount = 0
    let successCount = 0

    window.fetch = async (url, options) => {
        requestCount++
        const request = new URL(url)
        assertEqual(request.origin + request.pathname, "https://codecyprus.org/th/api" + endpoint, "Endpoint")
        assertEqual(options.method, "GET", "Request method")
        assertEqual(options.cache, "no-store", "Cache mode")
        assertEqual(Array.from(request.searchParams).length, Object.keys(query).length, "Query parameter count")
        for (const [name, value] of Object.entries(query)) {
            assertEqual(request.searchParams.get(name), value, `Query parameter '${name}'`)
        }
        return new Response(JSON.stringify(fixture))
    }

    try {
        const service = new TreasureHuntApiService(() => "Pat & Sam", () => successCount++)
        await check(service, new SessionService(service, "test-session"))
        assertEqual(requestCount, 1, "Number of requests")
        assertEqual(successCount, fixture.status === "OK" ? 1 : 0, "Success hook calls")
    } finally {
        window.fetch = originalFetch
    }
}

function getTestingResponse(endpoint, query) {
    const pathVariables = Object.entries(query).map(([name, value]) => ({ name, value }))
    return get(testingApiUrl + endpoint, ...pathVariables)
}

async function runTests(tests, resultsId, summaryId) {
    const buttons = document.querySelectorAll(".run-tests")
    const results = document.getElementById(resultsId)
    const summary = document.getElementById(summaryId)
    let passed = 0

    buttons.forEach(button => button.disabled = true)
    results.replaceChildren()
    summary.textContent = `Running ${tests.length} tests...`

    try {
        for (const [name, check] of tests) {
            const result = document.createElement("li")
            try {
                await check()
                passed++
                result.textContent = `Pass: ${name}`
            } catch (e) {
                result.textContent = `Fail: ${name}. ${e.message}`
            }
            results.appendChild(result)
        }
    } finally {
        summary.textContent = `${passed} of ${tests.length} passed; ${tests.length - passed} failed.`
        buttons.forEach(button => button.disabled = false)
    }
}

function runUnitTests() {
    return runTests(unitTests, "unitTestResults", "unitTestSummary")
}

function runTestingApiTests() {
    return runTests(testingApiTests, "testingApiResults", "testingApiSummary")
}
