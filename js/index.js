import Quiz from "./quiz.js";
import Question from "./question.js";

const quizOptions = document.getElementById("quizOptions");
const playerName = document.getElementById("playerName");
const category = document.getElementById("categoryMenu");
const difficulty = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startBtn = document.getElementById("startQuiz");
const questionsContainer = document.getElementById("questionsContainer");

let currentQuiz = null;

function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>

      <h3 class="error-title">
        Oops! Something went wrong
      </h3>

      <p class="error-message">
        ${message}
      </p>

      <button class="btn-play retry-btn">
        Try Again
      </button>
    </div>
  `;

  document.querySelector(".retry-btn").addEventListener("click", () => {
    location.reload();
  });
}

async function startQuiz() {
  const number = Number(questionsNumber.value);

  if (number < 1 || number > 50) {
    alert("Questions must be between 1 and 50");
    return;
  }

  currentQuiz = new Quiz(
    category.value,
    difficulty.value,
    number,
    playerName.value || "Player",
  );

  quizOptions.classList.add("hidden");

  showLoading();

  try {
    await currentQuiz.getQuestions();

    const question = new Question(currentQuiz, questionsContainer);

    question.displayQuestion();
  } catch (error) {
    showError(error.message);
  }
}

startBtn.addEventListener("click", startQuiz);

questionsNumber.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    startQuiz();
  }
});
