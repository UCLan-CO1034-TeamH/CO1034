const questionTypes = {
    BOOLEAN: "BOOLEAN",
    INTEGER: "INTEGER",
    DECIMAL_FRACTION: "NUMERIC",
    SINGLE_CHOICE: "MCQ",
    TEXT: "TEXT"
}

class QuestionResponse {
    constructor(completed, question, numberOfQuestions) {
        this.completed = completed
        this.question = question
        this.numberOfQuestions = numberOfQuestions
    }
}

class Question {
    constructor(html, type, canBeSkipped, requiresLocation, index, correctScore, wrongScore, skipScore) {
        this.html             = html
        this.type             = type
        this.canBeSkipped     = canBeSkipped
        this.requiresLocation = requiresLocation
        this.index            = index
        this.correctScore     = correctScore
        this.wrongScore       = wrongScore
        this.skipScore        = skipScore
    }
}
