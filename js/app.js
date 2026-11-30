const currentError = {

    value: null,

    get() {
        return this.value
    },

    set(newValue) {
        const errorElement = document.getElementById(elementsIds.currentError)
        errorElement.innerText = newValue
        if (newValue) {
            enableElementVisibility(errorElement)
        } else {
            disableElementVisibility(errorElement)
        }
        this.value = newValue
    }

}

const elementsIds = {
    blockAvailableOfficialHunts: "blockAvailableOfficialHunts",
    blockEnterName:              "blockEnterName",
    blockMainMenuButtons:        "mainMenuButtons",
    buttonBrowseOfficialGames:   "browseOfficialGames",
    buttonPlaySyntheticGame:     "playSyntheticGame",
    currentError:                "currentError",
    formEnterName:               "formEnterName",
    inputName:                   "inputName",
    listAvailableOfficialHunts:  "listAvailableOfficialHunts",
    paragraphEnterName:          "paragraphEnterName",
    paragraphLoading:            "loading",
    paragraphSelectHunt:         "selectHunt",
    textName:                    "textName",
}

const loading = {

    value: false,

    get() {
        return this.value
    },

    start() {

        disableIdVisibility(elementsIds.blockMainMenuButtons)
        disableIdVisibility(elementsIds.blockAvailableOfficialHunts)

        enableIdVisibility(elementsIds.paragraphLoading)

        this.value = true

    },

    stop() {
        disableIdVisibility(elementsIds.paragraphLoading)
        this.value = false
    }

}

const localStorageKeys = {
    playerName: "playerName"
}

const huntApiService = new TreasureHuntApiService(
    () => playerName.get(),
    () => currentError.set("")
)

const invisibilityClassName = "hidden"

const playerName = {

    value: localStorage.getItem(localStorageKeys.playerName),

    get() {
        return this.value
    },

    set(newValue) {
        localStorage.setItem(localStorageKeys.playerName, newValue)
        this.value = newValue
    }

}

let sessionService = null;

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

function browseOfficialGames() {
    loading.start()
    const blockAvailableOfficialHunts = document.getElementById(elementsIds.blockAvailableOfficialHunts)
    blockAvailableOfficialHunts.replaceChildren()
    getAvailableHunts()
        .then(hunts => {
            hunts.forEach(hunt => {
                const  blockIndividualHunt = document.createElement("div")
                const buttonIndividualHunt = document.createElement("button")
                buttonIndividualHunt.onclick = () => playOfficialGame(hunt.uuid)
                buttonIndividualHunt.innerText = hunt.name
                blockIndividualHunt.appendChild(buttonIndividualHunt)
                blockAvailableOfficialHunts.appendChild(blockIndividualHunt)
            })
            displayAvailableOfficialHuntsMenu()
        })
        .catch((error) => {
            displayMainMenu()
            currentError.set(error)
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

    enableIdVisibility(elementsIds.blockAvailableOfficialHunts)
}

function displayEnterNameMenu() {
    loading.stop()

    disableIdVisibility(elementsIds.blockMainMenuButtons)

    enableIdVisibility(elementsIds.blockEnterName)
}

function displayMainMenu() {
    loading.stop()

    disableIdVisibility(elementsIds.blockAvailableOfficialHunts)
    disableIdVisibility(elementsIds.blockEnterName)

    enableIdVisibility(elementsIds.blockMainMenuButtons)
    document.getElementById(elementsIds.textName).textContent = playerName.get()
}

function enableElementVisibility(element) {
    element.classList.remove(invisibilityClassName)
}

function enableIdVisibility(id) {
    enableElementVisibility(document.getElementById(id))
}

function enterName() {
    const inputName = document.getElementById(elementsIds.inputName)
    const nameTrimmed = inputName.value.trim()
    if (!nameTrimmed) {
        alert("Your name must not be blank.")
        inputName.value = ""
        return
    }
    playerName.set(nameTrimmed)
    displayMainMenu()
}

function init() {
    if (stringHasContent(playerName.get())) {
        displayMainMenu()
    } else {
        displayEnterNameMenu()
    }
}

function playOfficialGame(huntId) {
    startLoading()
    huntApiService.joinHunt(huntId).then(activeHunt => {

    }).catch(error => {
        currentError.set(error)
        displayAvailableOfficialHuntsMenu()
    })
}

function stringHasContent(value) {
    if (!value) {
        return false
    }
    return value.trim() !== ""
}

function toggleElementVisibility(element) {
    element.classList.toggle(invisibilityClassName)
}

function toggleIdVisibility(id) {
    toggleElementVisibility(document.getElementById(id))
}

function playSyntheticGame() {

}