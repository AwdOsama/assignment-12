export default class Question {
  constructor(quiz, container) {
    this.quiz = quiz;
    this.container = container;

    this.questionData = quiz.getCurrentQuestion();

    this.index = quiz.currentQuestionIndex;

    this.question = this.decodeHtml(this.questionData.question);

    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);

    this.category = this.decodeHtml(this.questionData.category);

    this.wrongAnswers = this.questionData.incorrect_answers.map((answer) =>
      this.decodeHtml(answer),
    );

    this.allAnswers = this.shuffleAnswers();

    this.answered = false;

    this.timerInterval = null;

    this.timeRemaining = 15;
    this.keydownHandler = null;
    this.warningSound = new Audio("./assest/mixkit-classic-alarm-995.wav");
    this.endSound = new Audio(
      "./assest/mixkit-end-of-show-clapping-crowd-477.wav",
    );
    this.correctAnswerS = new Audio(
      "./assest/mixkit-correct-answer-reward-952.wav",
    );
    this.falseAnswer = new Audio(
      "./assest/mixkit-wrong-answer-fail-notification-946.wav",
    );
  }
  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }
  shuffleAnswers() {
    const answers = [...this.wrongAnswers, this.correctAnswer];

    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [answers[i], answers[j]] = [answers[j], answers[i]];
    }

    return answers;
  }
  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }
  displayQuestion() {
    let questionHTML = "";
    questionHTML += `
    
    <div class="game-card question-card">

        <div class="xp-bar-container">

            <div class="xp-bar-header">

                <span class="xp-label">
                    <i class="fa-solid fa-bolt"></i>
                    Progress
                </span>

                <span class="xp-value">
                    Question ${this.index + 1}/${this.quiz.numberOfQuestions}
                </span>

            </div>

            <div class="xp-bar">

                <div
                    class="xp-bar-fill"
                    style="width:${this.getProgress()}%"
                ></div>

            </div>

        </div>
      <div class="stats-row">

        <div class="stat-badge category">
     <i class="fa-solid fa-bookmark"></i>
     <span>${this.category}</span>
       </div>

     <div class="stat-badge difficulty ${this.quiz.difficulty}">
     <i class="fa-solid fa-face-smile"></i>
     <span>${this.quiz.difficulty}</span>
       </div>

      <div class="stat-badge timer">
    <i class="fa-solid fa-stopwatch"></i>
    <span class="timer-value">${this.timeRemaining}</span>s
  </div>

  <div class="stat-badge counter">
    <i class="fa-solid fa-gamepad"></i>
    <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
  </div>

</div>
<h2 class="question-text">
  ${this.question}
</h2>
<div class="answers-grid">

  ${this.allAnswers
    .map(
      (answer, index) => `
        <button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">${index + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>
      `,
    )
    .join("")}

</div>
<p class="keyboard-hint">
  <i class="fa-regular fa-keyboard"></i>
  Press 1-${this.allAnswers.length} to select
</p>
<div class="score-panel">
    <div class="score-item">
        <div class="score-item-label">
            Score
        </div>

        <div class="score-item-value">
            ${this.quiz.score}
        </div>
    </div>
</div>
    </div>

    `;

    this.container.innerHTML = questionHTML;
    this.addEventListeners();
    this.startTimer();
  }
  addEventListeners() {
    const answerButtons = document.querySelectorAll(".answer-btn");

    answerButtons.forEach((button) => {
      button.addEventListener("click", () => {
        this.checkAnswer(button);
      });
    });
    this.keydownHandler = (e) => {
      const validKeys = ["1", "2", "3", "4"];

      if (validKeys.includes(e.key)) {
        const buttonIndex = Number(e.key) - 1;

        if (answerButtons[buttonIndex]) {
          this.checkAnswer(answerButtons[buttonIndex]);
        }
      }
    };

    document.addEventListener("keydown", this.keydownHandler);
  }
  removeEventListeners() {
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler);
    }
  }
  checkAnswer(choiceElement) {
    if (this.answered) return;

    this.answered = true;

    this.stopTimer();

    this.removeEventListeners();

    const selectedAnswer = choiceElement.dataset.answer;

    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add("correct");

      this.quiz.incrementScore();

      this.highlightCorrectAnswer();
      this.correctAnswerS.play();
    } else {
      choiceElement.classList.add("wrong");

      this.highlightCorrectAnswer();
      document.querySelectorAll(".answer-btn").forEach((btn) => {
        btn.classList.add("disabled");
      });
      this.falseAnswer.play();
    }

    const answerButtons = document.querySelectorAll(".answer-btn");

    answerButtons.forEach((button) => {
      if (button !== choiceElement) {
        button.classList.add("disabled");
      }
    });

    this.animateQuestion(1500);
  }
  highlightCorrectAnswer() {
    const answerButtons = document.querySelectorAll(".answer-btn");

    answerButtons.forEach((button) => {
      if (
        button.dataset.answer.toLowerCase() === this.correctAnswer.toLowerCase()
      ) {
        button.classList.add("correct-reveal");
      }
    });
  }
  startTimer() {
    const timerElement = document.querySelector(".timer-value");

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;

      timerElement.textContent = this.timeRemaining;

      if (this.timeRemaining <= 5) {
        timerElement.parentElement.classList.add("warning");
      }

      if (this.timeRemaining === 5) {
        this.warningSound.play();
      }

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }
  stopTimer() {
    clearInterval(this.timerInterval);
  }
  handleTimeUp() {
    this.answered = true;

    this.removeEventListeners();

    this.highlightCorrectAnswer();
    document.querySelectorAll(".answer-btn").forEach((btn) => {
      btn.classList.add("disabled");
    });

    const card = document.querySelector(".question-card");

    card.insertAdjacentHTML(
      "beforeend",
      `
      <div class="time-up-message">
        <i class="fa-solid fa-clock"></i>
        TIME'S UP!
      </div>
    `,
    );

    this.animateQuestion(1500);
  }
  getNextQuestion() {
    if (this.quiz.nextQuestion()) {
      const nextQuestion = new Question(
        this.quiz,
        this.container,
      );

      nextQuestion.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();
      this.endSound.play();

      const restartBtn = document.querySelector(".btn-restart");

      if (restartBtn) {
        restartBtn.addEventListener("click", () => {
          location.reload();
        });
      }
    }
  }
  animateQuestion(duration = 500) {
    setTimeout(() => {
      const card = document.querySelector(".question-card");

      card.classList.add("exit");

      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}
