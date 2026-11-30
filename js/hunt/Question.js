const questionTypes = {
    BOOLEAN: "BOOLEAN",
    INTEGER: "INTEGER",
    DECIMAL_FRACTION: "NUMERIC",
    MULTIPLE_CHOICE: "MCQ",
    TEXT: "TEXT"
}

class Question {
    constructor(completed, text, type, canBeSkipped, requiresLocation, index, correctScore, wrongScore, skipScore) {
        this.completed        = completed
        this.questionText     = text
        this.questionType     = type
        this.canBeSkipped     = canBeSkipped
        this.requiresLocation = requiresLocation
        this.index            = index
        this.correctScore     = correctScore
        this.wrongScore       = wrongScore
        this.skipScore        = skipScore
    }
}