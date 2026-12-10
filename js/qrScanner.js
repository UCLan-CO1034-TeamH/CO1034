const qrScanner = createQrScanner()

function createQrScanner() {
    const panel = document.getElementById("qrScanner")
    const questionContent = document.getElementById("questionContent")
    const scanButton = document.getElementById("scanQr")
    const backButton = document.getElementById("qrBack")
    const cameraButton = document.getElementById("qrCamera")
    const imageButton = document.getElementById("qrChooseImage")
    const imageInput = document.getElementById("qrImage")
    const preview = document.getElementById("qrPreview")
    const status = document.getElementById("qrStatus")
    const resultPanel = document.getElementById("qrResultPanel")
    const result = document.getElementById("qrResult")
    const link = document.getElementById("qrLink")
    const useAnswer = document.getElementById("qrUseAnswer")
    const canvas = document.createElement("canvas")
    const context = canvas.getContext("2d", { willReadFrequently: true })

    let decoder
    let operation = 0
    let cameraActive = false
    let stream
    let timer
    let insertAnswer

    function loadDecoder() {
        decoder ??= new Promise((resolve, reject) => {
            const script = document.createElement("script")
            script.src = "js/vendor/jsQR-1.4.0.js"
            script.onload = () => resolve(window.jsQR)
            script.onerror = () => {
                script.remove()
                decoder = undefined
                reject(new Error("The QR decoder could not load. Try again."))
            }
            document.head.append(script)
        })
        return decoder
    }

    function stopScan() {
        operation++
        clearTimeout(timer)
        stream?.getTracks().forEach(track => track.stop())
        stream = undefined
        preview.srcObject = null
        preview.hidden = true
        cameraActive = false
        cameraButton.textContent = "Use camera"
        return operation
    }

    function isOpen() {
        return !panel.classList.contains("hidden")
    }

    function isCurrent(scan) {
        return isOpen() && scan === operation
    }

    function close(focusTarget = scanButton) {
        stopScan()
        panel.classList.add("hidden")
        questionContent.classList.remove("hidden")
        focusTarget?.focus()
    }

    function clearResult() {
        result.textContent = ""
        resultPanel.classList.add("hidden")
        link.removeAttribute("href")
        link.classList.add("hidden")
        useAnswer.classList.add("hidden")
    }

    function showResult(payload) {
        stopScan()
        const text = payload.trim()
        if (!text) {
            status.textContent = "This QR code is empty. Try another code."
            return
        }

        result.textContent = text
        resultPanel.classList.remove("hidden")
        const url = getWebUrl(text)
        if (url) {
            link.href = url.href
            link.classList.remove("hidden")
            status.textContent = "Link found. You can open it in a new tab."
        } else {
            useAnswer.classList.remove("hidden")
            status.textContent = "Text found. Read the clue or use the text as your answer."
        }
    }

    function readFrame(decode, source, width, height, maxSize) {
        const scale = Math.min(1, maxSize / Math.max(width, height))
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        context.fillStyle = "white"
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(source, 0, 0, canvas.width, canvas.height)
        const frame = context.getImageData(0, 0, canvas.width, canvas.height)
        return decode(frame.data, frame.width, frame.height)
    }

    function scanCameraFrame(decode, scan) {
        if (!isCurrent(scan)) {
            return
        }
        if (preview.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && preview.videoWidth) {
            const code = readFrame(decode, preview, preview.videoWidth, preview.videoHeight, 960)
            if (code) {
                showResult(code.data)
                return
            }
        }
        timer = setTimeout(() => scanCameraFrame(decode, scan), 150)
    }

    async function toggleCamera() {
        if (cameraActive) {
            stopScan()
            status.textContent = "Camera stopped. You can restart it or choose an image."
            return
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            status.textContent = "Camera access is unavailable here. Choose an image instead."
            return
        }

        const scan = stopScan()
        clearResult()
        cameraActive = true
        cameraButton.textContent = "Stop camera"
        status.textContent = "Waiting for camera access."

        try {
            const camera = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: "environment" } },
                audio: false
            })
            if (!isCurrent(scan)) {
                camera.getTracks().forEach(track => track.stop())
                return
            }

            stream = camera
            preview.srcObject = camera
            preview.hidden = false
            for (const track of camera.getVideoTracks()) {
                track.addEventListener("ended", () => {
                    if (isCurrent(scan)) {
                        stopScan()
                        status.textContent = "The camera stopped. Restart it or choose an image."
                    }
                }, { once: true })
            }
            await preview.play()
            const decode = await loadDecoder()
            if (isCurrent(scan)) {
                status.textContent = "Hold the QR code steady inside the preview."
                scanCameraFrame(decode, scan)
            }
        } catch (error) {
            if (isCurrent(scan)) {
                stopScan()
                status.textContent = error.name === "NotAllowedError" ?
                    "Camera access was blocked. Allow it in your browser settings or choose an image." :
                    "Could not scan with the camera. Try again or choose an image."
            }
        }
    }

    async function scanImage() {
        const file = imageInput.files[0]
        if (!file) {
            return
        }

        const scan = stopScan()
        imageInput.value = ""
        clearResult()
        status.textContent = "Scanning image."

        const url = URL.createObjectURL(file)
        const image = new Image()
        try {
            image.src = url
            const [decode] = await Promise.all([loadDecoder(), image.decode()])
            if (!isCurrent(scan)) {
                return
            }
            const code = readFrame(decode, image, image.naturalWidth, image.naturalHeight, 1600)
            if (code) {
                showResult(code.data)
            } else {
                status.textContent = "No QR code found. Try a closer photo or crop the image around the code."
            }
        } catch {
            if (isCurrent(scan)) {
                status.textContent = "Could not scan this image. Try another image, such as a JPEG or PNG."
            }
        } finally {
            URL.revokeObjectURL(url)
        }
    }

    cameraButton.addEventListener("click", toggleCamera)
    imageButton.addEventListener("click", () => imageInput.click())
    imageInput.addEventListener("change", scanImage)
    backButton.addEventListener("click", () => close())
    useAnswer.addEventListener("click", () => {
        const input = insertAnswer(result.textContent)
        if (input) {
            close(input)
        } else {
            status.textContent = "That text does not fit this answer field. Read it as a clue and enter your answer manually."
        }
    })
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && isOpen()) {
            event.preventDefault()
            close()
        }
    })
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && cameraActive) {
            stopScan()
            status.textContent = "Camera paused. Restart it or choose an image."
        }
    })
    window.addEventListener("pagehide", () => {
        if (isOpen()) {
            close(null)
        }
    })

    return {
        open(onInsertAnswer) {
            stopScan()
            clearResult()
            status.textContent = ""
            insertAnswer = onInsertAnswer
            questionContent.classList.add("hidden")
            panel.classList.remove("hidden")
            cameraButton.focus()
        }
    }
}

function getWebUrl(text) {
    if (!/^https?:\/\//i.test(text)) {
        return null
    }
    try {
        return new URL(text)
    } catch {
        return null
    }
}
