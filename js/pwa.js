if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./serviceWorker.js").catch(error => {
        console.warn("Could not enable offline support:", error.message)
    })
}

const offlineNotice = document.getElementById("offlineNotice")
if (offlineNotice) {
    const updateOfflineNotice = () => {
        offlineNotice.hidden = navigator.onLine
    }

    window.addEventListener("online", updateOfflineNotice)
    window.addEventListener("offline", updateOfflineNotice)
    updateOfflineNotice()
}
