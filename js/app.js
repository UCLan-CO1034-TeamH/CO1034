const answer = {

    validSingleChoiceValues: ["A", "B", "C", "D"],
    boolean: true,
    integer: 1,
    decimalFraction: 1,
    singleChoice: "A",
    text: "Love", /* because "Love is the answer", according to the lyrics of the "Morandi – Angels" song 
    – rederring to the "what's the answe to life?" question */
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
            case questionTypes.decimalFraction:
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
                let newNumberValue = Number(newValue)
                this.integer = newNumberValue
                this.isValid = Number.isInteger(newNumberValue)
                break
            case questionTypes.decimalFraction:
                newNumberValue = Number(newValue)
                this.decimalFraction = newNumberValue
                this.isValid = Number.isFinite(newNumberValue)
                break
            case questionTypes.SINGLE_CHOICE:
                this.singleChoice = newValue
                this.isValid = this.validSingleChoiceValues.includes(newValue)
                break
            case questionTypes.TEXT:
                this.text = newValue
                this.isValid = typeof newValue === "string"
                break
        }
        document.getElementById(elements.buttons.submitAnswer).disabled = !this.isValid
    },

    setBoolean(newValue) {
        this.set(questionTypes.BOOLEAN, newValue)
    },

    setInteger(newValue) {
        this.set(questionTypes.INTEGER, newValue)
    },

    setFraction(newValue) {
        this.set(questionTypes.DECIMAL_FRACTION, newValue)
    },

    setChoice(newValue) {
        this.set(questionTypes.SINGLE_CHOICE, newValue)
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
        leaderboard:   "blockLeaderboard",
        mainMenu:      "blockMainMenu",
        officialHunts: "blockOfficialHuntsList",
        officialMenu:  "blockOfficialHuntsMenu",
        question:      "blockQuestion"
    },
    buttons: {
        escapeEnterNameMenu: "escapeEnterNameMenu",
        firstPage:    "firstPage",
        lastPage:     "lastPage",
        nextPage:     "nextPage",
        previousPage: "previousPage",
        skipQuestion: "skipQuestion",
        submitAnswer: "submitAnswer"
    },
    inputs: {
        name:       "inputName",
        pageNumber: "pageNumber",
        pageSize:   "pageSize",
        shift:      "shift"
    },
    paragraphs: {
        error: "error",
        loading: "loading",
        question: "paragraphQuestion"
    },
    tables: {
        bodies: {
            leaderboard: "leaderboardTableBody"
        }
    },
    texts: {
        name: "textName",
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

let latestLocationSharing = -1

const leaderboard = {

    numberOfPlayers: {
        get(fallbackNumber) {
            return localStorage.getItem(localStorageKeys.numberOfPlayers) ?? fallbackNumber
        },
        set(newValue) {
            localStorage.setItem(localStorageKeys.numberOfPlayers, newValue)
        }
    },
    pageSize: 10,
    players: [],
    startIndex: 0,

    assertWithinBounds() {
        const numberOfPlayers = this.getNumberOfPlayers()
        if (this.startIndex < 0) {
            throw new Error(`Start index ${this.startIndex} is negative`)
        }
        if (this.startIndex >= numberOfPlayers) {
            throw new Error(
                `The number of players is ${numberOfPlayers}, therefore end index is ` +
                    `${numberOfPlayers - 1}, while start index ${this.startIndex} is used`
            )
        }
    },

    getLastPageNumber() {
        return Math.ceil(
            (
                this.getNumberOfPlayers()
                    - this.getShift()
            ) / this.pageSize
        )
    },

    getNumberOfPlayers() {
        return this.numberOfPlayers.get(this.players.length)
    },

    getCurrentPageNumber() {
        return (this.startIndex - this.getShift()) / this.pageSize + 1
    },

    getShift() {
        return this.startIndex % this.pageSize
    },

    async display() {

        const tableBody = document.getElementById(elements.tables.bodies.leaderboard)
        tableBody.replaceChildren()

        const indexAfterEnd = this.startIndex + this.pageSize
        let extendedDataWasLoaded = false

        for (i = this.startIndex; i < indexAfterEnd; i++) {

            if (i >= this.getNumberOfPlayers()) {
                break
            } else if (!extendedDataWasLoaded && i >= this.players.length) {
                await this.load(indexAfterEnd)
                loading.stop()
                this.placeElement(i, tableBody)
                extendedDataWasLoaded = true
            } else {
                this.placeElement(i, tableBody)
            }

        }

        loading.stop()
        enableIdVisibility(elements.blocks.leaderboard)

    },

    async load(limit = 100) {
        loading.start()
        const leaderboardResponse = await session.service.fetchCurrentLeaderboard(true, limit)
        this.numberOfPlayers.set(leaderboardResponse.numOfPlayers)
        this.players = leaderboardResponse.leaderboard
    },

    async loadAndDisplay() {
        await this.load()
        await this.display()
    },

    async openPage(pageNumber) {
        loading.start()
        this.setStartIndex(this.getShift() + (pageNumber - 1) * this.pageSize)
        this.assertWithinBounds()
        await this.display()
        document.getElementById(elements.inputs.pageNumber).value = pageNumber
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

        completionTimeCell.textContent = new Date(
            player.completionTime
        ).toLocaleString();

        row.append(indexCell, nameCell, scoreCell, completionTimeCell);
        tableBody.appendChild(row);
    },

    setStartIndex(newValue) {
        this.startIndex = newValue
        this.assertWithinBounds()
        const currentPageNumber = this.getCurrentPageNumber()
        document.getElementById(elements.buttons.firstPage   ).disabled = currentPageNumber === 1
        document.getElementById(elements.buttons.previousPage).disabled = currentPageNumber === 1
        const lastPageNumber = this.getLastPageNumber()
        document.getElementById(elements.buttons.nextPage).disabled = currentPageNumber === lastPageNumber
        document.getElementById(elements.buttons.lastPage).disabled = currentPageNumber === lastPageNumber
    }

}

const loading = {

    value: false,

    get() {
        return this.value
    },

    start() {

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

const huntApiService = new TreasureHuntApiService(
    () => playerName.get(),
    () => error.set("")
)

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

    display(previousAnswerComment = null, scoreAdjustment = null) {

        const scoreDisplayed = document.getElementById(elements.texts.score)
        if (scoreAdjustment) {
            scoreDisplayed.innerHTML = "<s>" + score + "</s> → "
            score += scoreAdjustment
            scoreDisplayed.innerHTML += score
        } else {
            scoreDisplayed.innerHTML = score
        }

        const currentValue = this.get()

        const questionHtml = previousAnswerComment ? 
            previousAnswerComment + "<br>" + currentValue.html : 
            currentValue.html
        document.getElementById(elements.paragraphs.question).innerHTML = questionHtml

        const blockAnswerInput = document.getElementById(elements.blocks.answer)
        blockAnswerInput.replaceChildren()

        function createClickableAnswer(text, onclick) {
            const clickableAnswer = document.createElement("span")
            const textAnswer = document.createElement("a")
            textAnswer.innerText = text
            clickableAnswer.appendChild(textAnswer)
            clickableAnswer.onclick = onclick
            return clickableAnswer
        }

        function createInput(type, listener) {
            const input = document.createElement("input")
            input.type = type
            input.placeholder = "Enter the answer"
            blockAnswerInput.appendChild(input)
            addInputEventListener(input, listener)
            return input
        }

        function createInputNumber(listener) {
            return createInput("number", listener)
        }

        switch (currentValue.type) {
            case questionTypes.BOOLEAN:
                blockAnswerInput.appendChild(createClickableAnswer("True",  () => answer.setBoolean(true)))
                blockAnswerInput.appendChild(createClickableAnswer("False", () => answer.setBoolean(false)))
                break
            case questionTypes.INTEGER:
                const input = createInputNumber(reactToIntegerInput)
                input.step = "1"
                break
            case questionTypes.DECIMAL_FRACTION:
                createInputNumber(reactToFractionInput)
                break
            case questionTypes.SINGLE_CHOICE:
                function addClickableAnswer(row, option) {
                    row.appendChild(createClickableAnswer(option, () => answer.setChoice(option)))
                }
                const rowAB = document.createElement("div")
                addClickableAnswer(rowAB, "A")
                addClickableAnswer(rowAB, "B")
                blockAnswerInput.appendChild(rowAB)
                const rowCD = document.createElement("div")
                addClickableAnswer(rowAB, "C")
                addClickableAnswer(rowAB, "D")
                blockAnswerInput.appendChild(rowCD)
                break
            case questionTypes.TEXT:
                createInput("text", reactToTextInput)
                break
        }

        loading.stop()

        setIdVisibility(elements.buttons.skipQuestion, currentValue.canBeSkipped)
        enableIdVisibility(elements.blocks.question)

    },

    get() {
        return JSON.parse(localStorage.getItem(localStorageKeys.question))
    },

    set(newValue) {
        setItem(localStorageKeys.question, JSON.stringify(newValue))
    }

}

let score = 0

const session = {

    service: new SessionService(),

    getId() {
        return localStorage.getItem(localStorageKeys.sessionId)
    },

    initServiceWithCurrentId() {
        this.service = new SessionService(huntApiService, this.getId())
    },

    setId(newValue) {
        setItem(localStorageKeys.sessionId, newValue)
        this.initServiceWithCurrentId()
    }

}

document.addEventListener("DOMContentLoaded", () => init())

function addInputEventListener(input, listener) {
    input.addEventListener("input", event => listener(event.target.value))
}

function addInputEventListenerById(inputId, listener) {
    addInputEventListener(document.getElementById(inputId), listener)
}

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
    loading.start()
    const listOfficialHunts = document.getElementById(elements.blocks.officialHunts)
    listOfficialHunts.replaceChildren()
    getAvailableHunts()
        .then(hunts => {
            hunts.forEach(hunt => {
                const sectionIndividualHunt = document.createElement("div")
                const  buttonIndividualHunt = document.createElement("button")
                buttonIndividualHunt.onclick = () => playOfficialHunt(hunt.uuid)
                buttonIndividualHunt.innerText = hunt.name
                sectionIndividualHunt.appendChild(buttonIndividualHunt)
                listOfficialHunts.appendChild(sectionIndividualHunt)
            })
            displayAvailableOfficialHuntsMenu()
        })
        .catch((e) => {
            displayMainMenu()
            error.set(e)
        })
}

function chooseAnswer(letter) {
    answer.singleChoice = letter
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

function init() {

    function continueWithoutHunt() {

        Object.values(questionTypes).forEach(questionType => answer.clear(questionType))
        session.setId(null)

        if (stringHasContent(playerName.get())) {
            displayMainMenu()
        } else {
            displayEnterNameMenuInescapable()
        }

    }

    if (session.getId()) {
        session.initServiceWithCurrentId()
        session.service.getCurrentScore().then(scoreResponse => {
            score = scoreResponse.score
            if (scoreResponse.completed) {
                leaderboard.loadAndDisplay()
            } else if (scoreResponse.timeRunOut || !question.get()) {
                continueWithoutHunt()
            } else {
                question.display()
            }
        })
    } else {
        continueWithoutHunt()
    }

    //start
    leaderboard.setStartIndex(0)

    const inputPageNumber = document.getElementById(elements.inputs.pageNumber)
    const inputPageSize   = document.getElementById(elements.inputs.pageSize)
    const inputShift      = document.getElementById(elements.inputs.shift)

    inputPageNumber.value = leaderboard.getCurrentPageNumber()
    inputPageSize.value   = leaderboard.pageSize
    inputShift.value      = leaderboard.getShift()

    function updateMaxValues() {
        const maxPageNumber = leaderboard.getLastPageNumber()
        inputPageNumber.max = maxPageNumber
        if (Number(inputPageNumber.value) > maxPageNumber) {
            inputPageNumber.value = maxPageNumber
        }
        const maxShift = leaderboard.pageSize - 1
        inputShift.max = maxShift
        if (Number(inputShift.value) > maxShift) {
            inputShift.value = maxShift
        }
    }

    updateMaxValues()

    addInputEventListener(inputPageNumber, value => {
        leaderboard.openPage(Number(value))
    })
    addInputEventListener(inputPageSize, value => {
        leaderboard.pageSize = Number(value)
        updateMaxValues()
        leaderboard.display()
    })
    addInputEventListener(inputShift, value => {
        leaderboard.setStartIndex(
            (leaderboard.getCurrentPageNumber() - 1) * leaderboard.pageSize + Number(value)
        )
        updateMaxValues()
        leaderboard.display()
    })
    //end

}

function openFirstPage() {
    leaderboard.openPage(1)
}

function openLastPage() {
    leaderboard.openPage(leaderboard.getLastPageNumber())
}

function openNextPage() {
    leaderboard.openPage(leaderboard.getCurrentPageNumber() + 1)
}

function openPreviousPage() {
    leaderboard.openPage(leaderboard.getCurrentPageNumber() - 1)
}

function playOfficialHunt(huntId) {
    loading.start()
    huntApiService.joinHunt(huntId).then(activeHunt => {
        session.setId(activeHunt.sessionId)
        session.service.getNextQuestion()
            .then(questionResponse => {
                question.set(questionResponse.question)
                question.display()
            })
    }).catch(e => {
        error.set(e)
        displayAvailableOfficialHuntsMenu()
    })
}

function playSyntheticHunt() {

}

function reactToFractionInput(newValue) {
    answer.setFraction(newValue)
}

function reactToIntegerInput(newValue) {
    answer.setInteger(newValue)
}

function reactToTextInput(newValue) {
    answer.setText(newValue)
}

function refreshLeaderboard() {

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

    const buttonSkipQuestion = document.getElementById(elements.buttons.skipQuestion)
    buttonSkipQuestion.disabled = true

    try {
        session.service.skipCurrentQuestion().then(skipResponse => {
            if (skipResponse.completed) {
                leaderboard.loadAndDisplay()
            } else {
                session.service.getNextQuestion().then(questionResponse => {
                    question.set(questionResponse.question)
                    question.display(skipResponse.message, skipResponse.scoreAdjustment)
                })
            }
        })
    } catch (e) {
        error.set(e)
    } finally {
        buttonSkipQuestion.disabled = false
    }

}

function stringHasContent(value) {
    if (!value) {
        return false
    }
    return value.trim() !== ""
}

function submitAnswer() {

    const buttonSubmitAnswer = document.getElementById(elements.buttons.submitAnswer)
    buttonSubmitAnswer.disabled = true

    try {

        function sendAnswer() {
            session.service.sendAnswer(answer.get(question.get().type)).then(answerResponse => {
                if (answerResponse.completed) {
                    leaderboard.loadAndDisplay()
                } else {
                    session.service.getNextQuestion().then(questionResponse => {
                        question.set(questionResponse.question)
                        question.display(answerResponse.message, answerResponse.scoreAdjustment)
                    })
                }
            })
        }

        const now = Date.now()
        if (question.requiresLocation && now - latestLocationSharing >= 30 * 1000) {
            navigator.permissions.query({
                name: "geolocation"
            }).then(permission => {
                if (permission.state === "denied") {
                    throw new Error("Location access is blocked.")
                }
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        session.service.shareLocation(
                            position.coords.latitude, 
                            position.coords.longitude
                        ).then(() => {
                            latestLocationSharing = now
                            sendAnswer()
                        })
                    },
                    (error) => {
                        let throwMessage = ""
                        switch (error.code) {
                            case error.PERMISSION_DENIED:
                                throwMessage = "You must allow location access to continue"
                                break

                            case error.POSITION_UNAVAILABLE:
                                throwMessage = "Location information unavailable"
                                break

                            case error.TIMEOUT:
                                throwMessage = "Location request timed out"
                                break
                        }
                        throw new Error(throwMessage)
                    },
                    {
                        enableHighAccuracy: true,
                        timeout: 20 * 1000,
                        maximumAge: 0 // Cache is invalidated immediately
                    }
                );
            })
        } else {
            sendAnswer()
        }
    } catch (e) {
        error.set(e)
        buttonSubmitAnswer.disabled = false
    }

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