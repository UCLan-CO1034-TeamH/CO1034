const qrScanner = {
    panel: document.getElementById("qrScanner"),
    cameraButton: document.getElementById("qrCamera"),
    imageInput: document.getElementById("qrImage"),
    preview: document.getElementById("qrPreview"),
    status: document.getElementById("qrStatus"),
    result: document.getElementById("qrResult"),
    canvas: document.createElement("canvas"),
    operation: 0,
    cameraActive: false,
    stream: null,
    timer: null,

    open() {
        this.clearResult()
        this.status.textContent = ""
        document.getElementById("questionContent").classList.add("hidden")
        this.panel.classList.remove("hidden")
        this.cameraButton.focus()
    },

    close() {
        this.stopScan()
        this.panel.classList.add("hidden")
        document.getElementById("questionContent").classList.remove("hidden")
        document.getElementById("scanQr").focus()
    },

    stopScan() {
        // A camera permission prompt or image load may finish after the user goes back.
        this.operation++
        clearTimeout(this.timer)
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop())
            this.stream = null
        }
        this.preview.srcObject = null
        this.preview.hidden = true
        this.cameraActive = false
        this.cameraButton.textContent = "Use camera"
    },

    clearResult() {
        this.result.textContent = ""
        document.getElementById("qrResultPanel").classList.add("hidden")
        const link = document.getElementById("qrLink")
        link.removeAttribute("href")
        link.classList.add("hidden")
        document.getElementById("qrUseAnswer").classList.add("hidden")
    },

    showResult(payload) {
        this.stopScan()
        const text = payload.trim()
        if (!text) {
            this.status.textContent = "This QR code is empty. Try another code."
            return
        }

        this.result.textContent = text
        document.getElementById("qrResultPanel").classList.remove("hidden")
        let url
        try {
            url = new URL(text)
        } catch {
            // Plain-text clues are not URLs.
        }
        if (url && (url.protocol === "https:" || url.protocol === "http:")) {
            const link = document.getElementById("qrLink")
            link.href = url.href
            link.classList.remove("hidden")
            this.status.textContent = "Link found. You can open it in a new tab."
        } else {
            document.getElementById("qrUseAnswer").classList.remove("hidden")
            this.status.textContent = "Text found. Read the clue or use the text as your answer."
        }
    },

    useAnswer() {
        const input = fillScannedAnswer(this.result.textContent)
        if (input) {
            this.close()
            input.focus()
        } else {
            this.status.textContent = "That text does not fit this answer field. Read it as a clue and enter your answer manually."
        }
    },

    readFrame(source, maxSize) {
        const width = source.videoWidth || source.naturalWidth
        const height = source.videoHeight || source.naturalHeight
        const scale = Math.min(1, maxSize / Math.max(width, height))
        this.canvas.width = Math.max(1, Math.round(width * scale))
        this.canvas.height = Math.max(1, Math.round(height * scale))
        const context = this.canvas.getContext("2d", { willReadFrequently: true })
        context.fillStyle = "white"
        context.fillRect(0, 0, this.canvas.width, this.canvas.height)
        context.drawImage(source, 0, 0, this.canvas.width, this.canvas.height)
        const frame = context.getImageData(0, 0, this.canvas.width, this.canvas.height)
        return jsQR(frame.data, frame.width, frame.height)
    },

    scanCameraFrame() {
        if (this.preview.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && this.preview.videoWidth) {
            const code = this.readFrame(this.preview, 960)
            if (code) {
                this.showResult(code.data)
                return
            }
        }
        this.timer = setTimeout(() => this.scanCameraFrame(), 150)
    },

    async toggleCamera() {
        if (this.cameraActive) {
            this.stopScan()
            this.status.textContent = "Camera stopped. You can restart it or choose an image."
            return
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            this.status.textContent = "Camera access is unavailable here. Choose an image instead."
            return
        }

        this.stopScan()
        const scan = this.operation
        this.clearResult()
        this.cameraActive = true
        this.cameraButton.textContent = "Stop camera"
        this.status.textContent = "Waiting for camera access."

        try {
            const camera = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: "environment" } },
                audio: false
            })
            if (scan !== this.operation) {
                camera.getTracks().forEach(track => track.stop())
                return
            }

            this.stream = camera
            this.preview.srcObject = camera
            this.preview.hidden = false
            for (const track of camera.getVideoTracks()) {
                track.addEventListener("ended", () => {
                    if (scan === this.operation) {
                        this.stopScan()
                        this.status.textContent = "The camera stopped. Restart it or choose an image."
                    }
                }, { once: true })
            }
            await this.preview.play()
            if (scan === this.operation) {
                this.status.textContent = "Hold the QR code steady inside the preview."
                this.scanCameraFrame()
            }
        } catch (error) {
            if (scan === this.operation) {
                this.stopScan()
                this.status.textContent = error.name === "NotAllowedError" ?
                    "Camera access was blocked. Allow it in your browser settings or choose an image." :
                    "Could not scan with the camera. Try again or choose an image."
            }
        }
    },

    async scanImage() {
        const file = this.imageInput.files[0]
        if (!file) {
            return
        }

        this.stopScan()
        const scan = this.operation
        this.imageInput.value = ""
        this.clearResult()
        this.status.textContent = "Scanning image."

        const url = URL.createObjectURL(file)
        const image = new Image()
        try {
            image.src = url
            await image.decode()
            if (scan !== this.operation) {
                return
            }
            const code = this.readFrame(image, 1600)
            if (code) {
                this.showResult(code.data)
            } else {
                this.status.textContent = "No QR code found. Try a closer photo or crop the image around the code."
            }
        } catch {
            if (scan === this.operation) {
                this.status.textContent = "Could not scan this image. Try another image, such as a JPEG or PNG."
            }
        } finally {
            URL.revokeObjectURL(url)
        }
    }
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !qrScanner.panel.classList.contains("hidden")) {
        event.preventDefault()
        qrScanner.close()
    }
})
document.addEventListener("visibilitychange", () => {
    if (document.hidden && qrScanner.cameraActive) {
        qrScanner.stopScan()
        qrScanner.status.textContent = "Camera paused. Restart it or choose an image."
    }
})
window.addEventListener("pagehide", () => qrScanner.stopScan())
