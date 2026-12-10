const answer = {

    validSingleChoiceValues: ["A", "B", "C", "D"],
    boolean: null,
    integer: null,
    decimalFraction: null,
    singleChoice: null,
    text: null,
    isValid: false,

    clear(questionType) {
        this.set(questionType, null)
    },

    get(questionType) {
        switch (questionType) {
            case questionTypes.BOOLEAN:
                return this.boolean
            case questionTypes.INTEGER:
                return this.integer
            case questionTypes.DECIMAL_FRACTION:
                return this.decimalFraction
            case questionTypes.SINGLE_CHOICE:
                return this.singleChoice
            case questionTypes.TEXT:
                return this.text
        }
    },

    set(questionType, newValue) {
        switch (questionType) {
            case questionTypes.BOOLEAN:
                this.boolean = newValue
                this.isValid = typeof newValue === "boolean"   
                break
            case questionTypes.INTEGER:
                this.integer = newValue
                this.isValid = Number.isInteger(newValue)
                break
            case questionTypes.DECIMAL_FRACTION:
                this.decimalFraction = newValue
                this.isValid = Number.isFinite(newValue)
                break
            case questionTypes.SINGLE_CHOICE:
                this.singleChoice = newValue
                this.isValid = this.validSingleChoiceValues.includes(newValue)
                break
            case questionTypes.TEXT:
                this.text = newValue
                this.isValid = stringHasContent(newValue)
                break
        }
        updateQuestionButtons()
    },

    setText(newValue) {
        this.set(questionTypes.TEXT, newValue)
    }

}

let changeNameClickedFromHuntsMenu = false;

const elements = {
    blocks: {
        answer:        "blockAnswerInput",
        enterName:     "blockEnterName",
        huntRecovery:  "blockHuntRecovery",
        leaderboard:   "blockLeaderboard",
        leaderboardFinalScore: "leaderboardFinalScore",
        mainMenu:      "blockMainMenu",
        officialHunts: "blockOfficialHuntsList",
        officialMenu:  "blockOfficialHuntsMenu",
        question:      "blockQuestion"
    },
    buttons: {
        endHunt:      "endHunt",
        escapeEnterNameMenu: "escapeEnterNameMenu",
        leaderboardBack: "leaderboardBack",
        leaveHunt:    "leaveHunt",
        nextPage:     "nextPage",
        previousPage: "previousPage",
        questionLeaderboard: "questionLeaderboard",
        retryHunt:    "retryHunt",
        scanQr:       "scanQr",
        skipQuestion: "skipQuestion",
        submitAnswer: "submitAnswer"
    },
    inputs: {
        name:       "inputName",
        pageNumber: "pageNumber",
        pageSize:   "pageSize"
    },
    paragraphs: {
        error: "error",
        leaderboardStatus: "leaderboardStatus",
        loading: "loading",
        noOfficialHunts: "noOfficialHunts",
        question: "paragraphQuestion"
    },
    tables: {
        bodies: {
            leaderboard: "leaderboardTableBody"
        }
    },
    texts: {
        leaderboardHeading: "leaderboardHeading",
        leaderboardPage: "leaderboardPage",
        leaderboardScore: "leaderboardScore",
        leaderboardTitle: "leaderboardTitle",
        name: "textName",
        questionTitle: "questionTitle",
        score: "score"
    }
}

const error = {

    value: null,

    clear() {
        this.set(null)
    },

    get() {
        return this.value
    },

    set(newValue) {
        const errorElement = document.getElementById(elements.paragraphs.error)
        errorElement.innerText = newValue
        if (newValue) {
            enableElementVisibility(errorElement)
        } else {
            disableElementVisibility(errorElement)
        }
        this.value = newValue
    }

}

const leaderboard = {

    view: null,
    isLoading: false,
    title: "Leaderboard",
    numberOfPlayers: 0,
    pageNumber: 1,
    pageSize: 10,
    players: [],

    reset() {
        this.view = null
        this.isLoading = false
        this.title = "Leaderboard"
        this.numberOfPlayers = 0
        this.pageNumber = 1
        this.pageSize = 10
        this.players = []
        document.getElementById(elements.tables.bodies.leaderboard).replaceChildren()
    },

    open({ fetchPlayers, onBack, backLabel = "⬅️ Return to main menu", title = "Leaderboard" }) {
        this.reset()
        this.view = { fetchPlayers, onBack }
        this.title = title

        const heading = document.getElementById(elements.texts.leaderboardHeading)
        heading.textContent = onBack ? "Leaderboard" : "Hunt complete!"
        document.getElementById(elements.texts.leaderboardScore).textContent = score
        setIdVisibility(elements.blocks.leaderboardFinalScore, !onBack)
        document.getElementById(elements.buttons.leaderboardBack).textContent = backLabel

        error.clear()
        disableIdVisibility(elements.blocks.question)
        disableIdVisibility(elements.blocks.officialMenu)
        loading.stop()
        enableIdVisibility(elements.blocks.leaderboard)
        heading.focus()
        return this.updatePage({ refresh: true })
    },

    close() {
        if (!this.view) {
            return
        }

        const { onBack } = this.view
        if (!onBack) {
            continueWithoutHunt()
            return
        }

        this.reset()
        disableIdVisibility(elements.blocks.leaderboard)
        onBack()
    },

    showStatus(message, failed = false) {
        const status = document.getElementById(elements.paragraphs.leaderboardStatus)
        status.textContent = message
        status.classList.toggle("app-error", failed)
        setIdVisibility(elements.paragraphs.leaderboardStatus, Boolean(message))
    },

    getLastPageNumber() {
        return Math.max(1, Math.ceil(this.numberOfPlayers / this.pageSize))
    },

    display() {
        document.getElementById(elements.texts.leaderboardTitle).textContent = this.title
        setIdVisibility(elements.texts.leaderboardTitle, this.title !== "Leaderboard" || !this.view.onBack)
        const tableBody = document.getElementById(elements.tables.bodies.leaderboard)
        tableBody.replaceChildren()

        const startIndex = (this.pageNumber - 1) * this.pageSize
        const endIndex = Math.min(startIndex + this.pageSize, this.players.length)
        for (let index = startIndex; index < endIndex; index++) {
            this.placeElement(index, tableBody)
        }

        const lastPageNumber = this.getLastPageNumber()
        const inputPageNumber = document.getElementById(elements.inputs.pageNumber)
        inputPageNumber.max = lastPageNumber
        inputPageNumber.value = this.pageNumber
        inputPageNumber.disabled = this.isLoading || this.numberOfPlayers === 0

        document.getElementById(elements.texts.leaderboardPage).textContent = `Page ${this.pageNumber} of ${lastPageNumber}`
        const inputPageSize = document.getElementById(elements.inputs.pageSize)
        inputPageSize.value = this.pageSize
        inputPageSize.disabled = this.isLoading
        document.getElementById(elements.buttons.previousPage).disabled = this.isLoading || this.pageNumber === 1
        document.getElementById(elements.buttons.nextPage).disabled = this.isLoading || this.pageNumber === lastPageNumber
    },

    async updatePage({
        pageNumber = this.pageNumber,
        pageSize = this.pageSize,
        refresh = false
    }) {
        const view = this.view
        if (this.isLoading || !view) {
            return
        }

        if (pageSize !== this.pageSize) {
            const startIndex = (this.pageNumber - 1) * this.pageSize
            pageNumber = Math.floor(startIndex / pageSize) + 1
        }

        const endIndex = pageNumber * pageSize
        const requestedLimit = refresh ? endIndex : Math.min(endIndex, this.numberOfPlayers)
        let failure = null

        try {
            if (refresh || requestedLimit > this.players.length) {
                this.isLoading = true
                this.showStatus("Loading leaderboard…")
                this.display()
                const response = await view.fetchPlayers(Math.max(100, requestedLimit))
                if (view !== this.view) {
                    return
                }
                this.numberOfPlayers = response.numOfPlayers
                this.players = response.leaderboard
                this.title = response.treasureHuntName || this.title
            }

            this.pageSize = pageSize
            this.pageNumber = Math.max(1, Math.min(pageNumber, this.getLastPageNumber()))
        } catch (e) {
            failure = e
        } finally {
            if (view === this.view) {
                this.isLoading = false
                if (failure) {
                    this.showStatus(`Could not load the leaderboard. ${failure.message}`, true)
                } else {
                    this.showStatus(this.numberOfPlayers === 0 ? "No scores yet." : "")
                }
                this.display()
            }
        }
    },

    placeElement(index, tableBody) {
                
        const player = this.players[index]

        const row = document.createElement("tr");

        const indexCell = document.createElement("td");
        indexCell.textContent = index + 1;

        const nameCell = document.createElement("td");
        nameCell.textContent = player.player;

        const scoreCell = document.createElement("td");
        scoreCell.textContent = player.score;

        const completionTimeCell = document.createElement("td");

        completionTimeCell.textContent = player.completionTime === 0 ?
            "Incomplete" : new Date(player.completionTime).toLocaleString();

        row.append(indexCell, nameCell, scoreCell, completionTimeCell);
        tableBody.appendChild(row);
    }

}

const loading = {

    value: false,

    get() {
        return this.value
    },

    start() {

        disableIdVisibility(elements.blocks.huntRecovery)
        disableIdVisibility(elements.blocks.leaderboard)
        disableIdVisibility(elements.blocks.mainMenu)
        disableIdVisibility(elements.blocks.officialMenu)
        disableIdVisibility(elements.blocks.question)

        enableIdVisibility(elements.paragraphs.loading)

        this.value = true

    },

    stop() {
        disableIdVisibility(elements.paragraphs.loading)
        this.value = false
    }

}

const localStorageKeys = {
    numberOfPlayers: "numberOfPlayers",
    playerName:      "playerName",
    question:        "question",
    sessionId:       "sessionId"
}

const huntApiService = new TreasureHuntApiService(() => playerName.get())

const invisibilityClassName = "hidden"

const playerName = {

    value: localStorage.getItem(localStorageKeys.playerName),

    get() {
        return this.value
    },

    set(newValue) {
        setItem(localStorageKeys.playerName, newValue)
        this.value = newValue
    }

}

const question = {

    value: null,

    display(currentValue, numberOfQuestions, previousAnswerComment = null, previousScore = score) {

        const questionNumber = currentValue.index + 1
        let title = "Question"
        if (Number.isInteger(questionNumber) && questionNumber > 0) {
            title += ` ${questionNumber}`
            if (Number.isInteger(numberOfQuestions) && numberOfQuestions >= questionNumber) {
                title += ` of ${numberOfQuestions}`
            }
        }
        document.getElementById(elements.texts.questionTitle).textContent = title

        const scoreDisplayed = document.getElementById(elements.texts.score)
        scoreDisplayed.textContent = score
        if (previousScore !== score) {
            const oldScore = document.createElement("s")
            oldScore.textContent = previousScore
            scoreDisplayed.prepend(oldScore, " → ")
        }

        this.value = currentValue
        answer.clear(currentValue.type)

        const questionText = document.getElementById(elements.paragraphs.question)
        questionText.innerHTML = currentValue.html
        if (previousAnswerComment) {
            questionText.prepend(document.createTextNode(previousAnswerComment), document.createElement("br"))
        }

        const blockAnswerInput = document.getElementById(elements.blocks.answer)
        blockAnswerInput.replaceChildren()

        function addAnswerChoice(text, value) {
            const label = document.createElement("label")
            const radio = document.createElement("input")
            radio.type = "radio"
            radio.name = "answerChoice"
            radio.value = value
            radio.addEventListener("change", () => answer.set(currentValue.type, value))
            label.append(radio, text)
            blockAnswerInput.appendChild(label)
        }

        function createInput(type) {
            const input = document.createElement("input")
            input.type = type
            input.className = "form-control app-input"
            input.placeholder = "Enter the answer"
            input.setAttribute("aria-label", "Enter the answer")
            blockAnswerInput.appendChild(input)
            return input
        }

        function createNumberInput(step) {
            const input = createInput("number")
            input.required = true
            input.step = step
            input.addEventListener("input", () => {
                answer.set(currentValue.type, input.validity.valid ? input.valueAsNumber : null)
            })
        }

        switch (currentValue.type) {
            case questionTypes.BOOLEAN:
                addAnswerChoice("True", true)
                addAnswerChoice("False", false)
                break
            case questionTypes.INTEGER:
                createNumberInput("1")
                break
            case questionTypes.DECIMAL_FRACTION:
                createNumberInput("any")
                break
            case questionTypes.SINGLE_CHOICE:
                for (const option of answer.validSingleChoiceValues) {
                    addAnswerChoice(option, option)
                }
                break
            case questionTypes.TEXT:
                const input = createInput("text")
                input.addEventListener("input", () => answer.setText(input.value))
                break
        }

        loading.stop()

        setIdVisibility(elements.buttons.skipQuestion, currentValue.canBeSkipped)
        enableIdVisibility(elements.blocks.question)

    }

}

let score = 0
let questionActionPending = false

const session = {

    service: null,

    restore() {
        const officialId = localStorage.getItem(localStorageKeys.sessionId)
        this.service = officialId ?
            new SessionService(huntApiService, officialId) : SyntheticSessionService.resume()
    },

    clear() {
        this.service?.discard?.()
        localStorage.removeItem(localStorageKeys.sessionId)
        this.service = null
    }

}

document.addEventListener("DOMContentLoaded", () => init())

async function getAvailableHunts() {
    let result = []
    const hunts = await huntApiService.getAvailableHunts()
    const now = Date.now();
    hunts.forEach(hunt => {
        if (hunt.startsOn <= now) {
            result.push(hunt)
        }
    });
    return result
}

function browseOfficialHunts() {
    error.clear()
    loading.start()
    const listOfficialHunts = document.getElementById(elements.blocks.officialHunts)
    listOfficialHunts.replaceChildren()
    getAvailableHunts()
        .then(hunts => {
            setIdVisibility(elements.paragraphs.noOfficialHunts, hunts.length === 0)
            hunts.forEach(hunt => {
                const sectionIndividualHunt = document.createElement("div")
                sectionIndividualHunt.className = "app-hunt-actions"
                const buttonIndividualHunt = document.createElement("button")
                buttonIndividualHunt.className = "button action-button"
                buttonIndividualHunt.onclick = () => playOfficialHunt(hunt.uuid)
                buttonIndividualHunt.innerText = hunt.name

                const leaderboardButton = document.createElement("button")
                leaderboardButton.className = "button action-button"
                leaderboardButton.textContent = "Leaderboard"
                leaderboardButton.setAttribute("aria-label", `View leaderboard for ${hunt.name}`)
                leaderboardButton.onclick = () => leaderboard.open({
                    fetchPlayers: limit => huntApiService.fetchCurrentLeaderboardUsingHunt(hunt.uuid, true, limit),
                    title: hunt.name,
                    backLabel: "⬅️ Back to official hunts",
                    onBack: () => {
                        displayAvailableOfficialHuntsMenu()
                        leaderboardButton.focus()
                    }
                })

                sectionIndividualHunt.append(buttonIndividualHunt, leaderboardButton)
                listOfficialHunts.appendChild(sectionIndividualHunt)
            })
            displayAvailableOfficialHuntsMenu()
        })
        .catch((e) => {
            displayMainMenu()
            error.set(e)
        })
}

function disableElementVisibility(element) {
    element.classList.add(invisibilityClassName)
}

function disableIdVisibility(id) {
    disableElementVisibility(document.getElementById(id))
}

function displayAvailableOfficialHuntsMenu() {
    loading.stop()

    disableIdVisibility(elements.blocks.enterName)

    enableIdVisibility(elements.blocks.officialMenu)
}

function displayEnterNameMenuEscapable() {
    displayEnterNameMenuInescapable()

    enableIdVisibility(elements.buttons.escapeEnterNameMenu)
}

function displayEnterNameMenuEscapableIntoHunts() {
    displayEnterNameMenuEscapable()
    changeNameClickedFromHuntsMenu = true
    error.clear()
}

function displayEnterNameMenuEscapableIntoMain() {
    displayEnterNameMenuEscapable()
    changeNameClickedFromHuntsMenu = false
}

function displayEnterNameMenuInescapable() {
    loading.stop()

    disableIdVisibility(elements.blocks.mainMenu)
    disableIdVisibility(elements.blocks.officialMenu)

    disableIdVisibility(elements.buttons.escapeEnterNameMenu)

    enableIdVisibility(elements.blocks.enterName)
}

function displayMainMenu() {
    loading.stop()

    disableIdVisibility(elements.blocks.officialMenu)
    disableIdVisibility(elements.blocks.enterName)

    enableIdVisibility(elements.blocks.mainMenu)
    document.getElementById(elements.texts.name).textContent = playerName.get()
}

function returnFromOfficialHunts() {
    error.clear()
    displayMainMenu()
}

function enableElementVisibility(element) {
    element.classList.remove(invisibilityClassName)
}

function enableIdVisibility(id) {
    enableElementVisibility(document.getElementById(id))
}

function escapeEnterNameMenu() {
    document.getElementById(elements.inputs.name).value = playerName.get()
    if (changeNameClickedFromHuntsMenu) {
        displayAvailableOfficialHuntsMenu()
    } else {
        displayMainMenu()
    }
}

function endCurrentHunt() {
    if (questionActionPending || !question.value) {
        return
    }

    let message = "End this hunt and return to the main menu? You won’t be able to resume this attempt."
    if (session.service instanceof SessionService) {
        message += " You may need a different player name to join this hunt again."
    }
    if (window.confirm(message)) {
        continueWithoutHunt()
        if (!session.service) {
            document.querySelector(`#${elements.blocks.mainMenu} button`).focus()
        }
    }
}

function continueWithoutHunt() {
    try {
        session.clear()
    } catch (e) {
        error.set(e.message)
        return
    }

    question.value = null
    localStorage.removeItem(localStorageKeys.numberOfPlayers)
    Object.values(questionTypes).forEach(questionType => answer.clear(questionType))
    leaderboard.reset()
    score = 0
    error.clear()

    disableIdVisibility(elements.blocks.huntRecovery)
    disableIdVisibility(elements.blocks.leaderboard)
    disableIdVisibility(elements.blocks.question)
    displayStartMenu()
}

function displayStartMenu() {
    if (stringHasContent(playerName.get())) {
        displayMainMenu()
    } else {
        displayEnterNameMenuInescapable()
    }
}

function init() {
    for (const field of ["pageNumber", "pageSize"]) {
        const input = document.getElementById(elements.inputs[field])
        input.addEventListener("change", () => {
            if (input.reportValidity()) {
                leaderboard.updatePage({ [field]: input.valueAsNumber })
            }
        })
    }

    try {
        localStorage.removeItem(localStorageKeys.question)
        session.restore()
    } catch (e) {
        displayStartMenu()
        error.set(e.message)
        return
    }

    if (session.service) {
        resumeHunt()
    } else {
        continueWithoutHunt()
    }
}

async function loadCurrentQuestion(message, previousScore) {
    const response = await session.service.getCurrentQuestion()
    if (response.completed) {
        await openSessionLeaderboard()
    } else {
        question.display(response.question, response.numberOfQuestions, message, previousScore)
    }
}

function showHuntRecovery(failure) {
    question.value = null
    disableIdVisibility(elements.blocks.question)
    loading.stop()
    const expired = failure instanceof TreasureHuntExpiredError
    setIdVisibility(elements.buttons.retryHunt, !expired)
    error.set(failure.message)
    enableIdVisibility(elements.blocks.huntRecovery)
    document.getElementById(expired ? elements.buttons.leaveHunt : elements.buttons.retryHunt).focus()
}

async function resumeHunt() {
    if (loading.get() || !session.service) {
        return
    }

    error.clear()
    loading.start()
    try {
        const scoreResponse = await session.service.getCurrentScore()
        score = scoreResponse.score
        if (scoreResponse.completed) {
            await openSessionLeaderboard()
        } else if (scoreResponse.timeRunOut) {
            showHuntRecovery(new TreasureHuntExpiredError("Time ran out for this hunt."))
        } else {
            await loadCurrentQuestion()
        }
    } catch (e) {
        showHuntRecovery(e)
    }
}

function openNextPage() {
    leaderboard.updatePage({ pageNumber: leaderboard.pageNumber + 1 })
}

function openPreviousPage() {
    leaderboard.updatePage({ pageNumber: leaderboard.pageNumber - 1 })
}

function playOfficialHunt(huntId) {
    return startHunt(async () => {
        const activeHunt = await huntApiService.joinHunt(huntId)
        setItem(localStorageKeys.sessionId, activeHunt.sessionId)
        return new SessionService(huntApiService, activeHunt.sessionId)
    }, displayAvailableOfficialHuntsMenu)
}

function playSyntheticHunt() {
    return startHunt(() => SyntheticSessionService.start(playerName.get()), displayMainMenu)
}

async function startHunt(createService, returnToMenu) {
    if (loading.get() || session.service) {
        return
    }

    error.clear()
    loading.start()
    try {
        session.service = await createService()
    } catch (e) {
        returnToMenu()
        error.set(e.message)
        return
    }

    score = 0
    try {
        await loadCurrentQuestion()
    } catch (e) {
        showHuntRecovery(e)
    }
}

function openSessionLeaderboard(opener) {
    const service = session.service
    if (!service || (opener && (questionActionPending || !question.value))) {
        return
    }

    const fetchPlayers = limit => service.fetchCurrentLeaderboard(true, limit)
    if (!opener) {
        return leaderboard.open({ fetchPlayers })
    }

    return leaderboard.open({
        fetchPlayers,
        backLabel: "⬅️ Back to question",
        onBack: () => {
            enableIdVisibility(elements.blocks.question)
            opener.focus()
        }
    })
}

function refreshLeaderboard() {
    return leaderboard.updatePage({ refresh: true })
}

function setIdVisibility(elementId, visible) {
    if (visible) {
        enableIdVisibility(elementId)
    } else {
        disableIdVisibility(elementId)
    }
}

function setItem(key, value) {
    if (!value) {
        localStorage.removeItem(key)
    } else {
        localStorage.setItem(key, value)
    }
}

function skipQuestion() {
    if (questionActionPending || !question.value?.canBeSkipped) {
        return
    }

    const { skipScore } = question.value
    const scoreMessage = Number.isFinite(skipScore) ?
        `Score change: ${new Intl.NumberFormat(undefined, { signDisplay: "exceptZero" }).format(skipScore)} points.` :
        "Skipping may change your score."
    if (window.confirm(`Skip this question? ${scoreMessage}`)) {
        return runQuestionAction(service => service.skipCurrentQuestion())
    }
}

function updateQuestionButtons() {
    document.getElementById(elements.buttons.endHunt).disabled =
        questionActionPending || !question.value
    document.getElementById(elements.buttons.questionLeaderboard).disabled =
        questionActionPending || !question.value
    document.getElementById(elements.buttons.scanQr).disabled =
        questionActionPending || !question.value
    document.getElementById(elements.buttons.skipQuestion).disabled =
        questionActionPending || !question.value?.canBeSkipped
    document.getElementById(elements.buttons.submitAnswer).disabled =
        questionActionPending || !question.value || !answer.isValid
}

function openClueScanner() {
    const currentQuestion = question.value
    if (questionActionPending || !currentQuestion) {
        return
    }

    qrScanner.open(value => {
        if (question.value !== currentQuestion) {
            return null
        }

        const answerBlock = document.getElementById(elements.blocks.answer)
        const input = answerBlock.querySelector('input:not([type="radio"])')
        if (input) {
            const candidate = input.cloneNode()
            candidate.value = value
            if (!stringHasContent(candidate.value) || !candidate.validity.valid) {
                return null
            }
            input.value = candidate.value
            input.dispatchEvent(new Event("input"))
            return input
        }

        const choices = answerBlock.querySelectorAll('input[type="radio"]')
        const choice = Array.from(choices).find(radio => radio.value.toLowerCase() === value.toLowerCase())
        if (choice) {
            choice.checked = true
            choice.dispatchEvent(new Event("change"))
        }
        return choice
    })
}

async function runQuestionAction(action, requiresLocation = false) {
    const service = session.service
    if (questionActionPending || !question.value || !service) {
        return
    }

    questionActionPending = true
    updateQuestionButtons()
    error.clear()

    let actionSent = false
    try {
        if (requiresLocation) {
            await shareCurrentLocation(service)
        }
        actionSent = true
        const response = await action(service)
        const previousScore = score
        score += response.scoreAdjustment ?? 0
        question.value = null
        if (response.completed) {
            await openSessionLeaderboard()
        } else {
            await loadCurrentQuestion(response.message, previousScore)
        }
    } catch (e) {
        const canStayOnQuestion = !actionSent || (question.value && e instanceof TreasureHuntApiError)
        if (canStayOnQuestion && !(e instanceof TreasureHuntExpiredError)) {
            error.set(e.message)
        } else {
            showHuntRecovery(e)
        }
    } finally {
        questionActionPending = false
        updateQuestionButtons()
    }
}

async function shareCurrentLocation(service) {
    if (!navigator.geolocation) {
        throw new Error("Location access is unavailable in this browser.")
    }
    const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            resolve,
            failure => {
                const message = failure.code === failure.PERMISSION_DENIED ?
                    "Location access is blocked. Allow location for this site in your browser’s site settings, then submit again." :
                    failure.message || "Could not read your location."
                reject(new Error(message))
            },
            { enableHighAccuracy: true, timeout: 20 * 1000, maximumAge: 0 }
        )
    })
    await service.shareLocation(position.coords.latitude, position.coords.longitude)
}

function stringHasContent(value) {
    if (!value) {
        return false
    }
    return value.trim() !== ""
}

function submitAnswer() {
    const currentQuestion = question.value
    const buttonSubmitAnswer = document.getElementById(elements.buttons.submitAnswer)
    const numberInput = document.querySelector(`#${elements.blocks.answer} input[type="number"]`)
    if (!currentQuestion || buttonSubmitAnswer.disabled || !answer.isValid ||
        (numberInput && !numberInput.reportValidity())) {
        return
    }

    const answerValue = numberInput ? numberInput.valueAsNumber : answer.get(currentQuestion.type)
    return runQuestionAction(service => service.sendAnswer(answerValue), currentQuestion.requiresLocation)
}

function submitEnterNameForm(form) {
    const inputName = document.getElementById(elements.inputs.name)
    const nameTrimmed = inputName.value.trim()
    if (!nameTrimmed) {
        alert("Your name must not be blank.")
        inputName.value = ""
        return
    }
    playerName.set(nameTrimmed)
    if (changeNameClickedFromHuntsMenu) {
        displayAvailableOfficialHuntsMenu()
    } else {
        displayMainMenu()
    }
}
