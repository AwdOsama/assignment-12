export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }
  bulidApiUrl() {
    const params = new URLSearchParams();
    params.append("amount", this.numberOfQuestions);
    params.append("difficulty", this.difficulty);
    if (this.category) {
      params.append("category", this.category);
    }
    return `https://opentdb.com/api.php?${params.toString()}`;
  }
  async getQuestions() {
    const url = this.bulidApiUrl();
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch questions");
    }
    const data = await response.json();
    if (data.response_code !== 0) {
      throw new Error("No questions found");
    }
    this.questions = data.results;
    return this.questions;
  }
  getCurrentQuestion() {
    if (this.currentQuestionIndex >= this.questions.length) {
      return null;
    }

    return this.questions[this.currentQuestionIndex];
  }
  incrementScore() {
    this.score++;
  }
  nextQuestion() {
    this.currentQuestionIndex++;

    return this.currentQuestionIndex < this.questions.length;
  }
  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }
  getHighScores() {
    try {
      return JSON.parse(localStorage.getItem("quizHighScores")) || [];
    } catch {
      return [];
    }
  }
  saveHighScore() {
    const scores = this.getHighScores();

    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString(),
    };

    scores.push(newScore);

    scores.sort((a, b) => b.percentage - a.percentage);

    localStorage.setItem("quizHighScores", JSON.stringify(scores.slice(0, 10)));
  }
isHighScore() {
  const scores = this.getHighScores();

  if (scores.length === 0) {
    return true;
  }
  return this.getScorePercentage() > scores[0].percentage;
}
endQuiz() {
  const percentage = this.getScorePercentage();

  const isNewRecord = this.isHighScore();

  this.saveHighScore();

  const highScores = this.getHighScores();

  return `
  <div class="game-card results-card">

    <h2 class="results-title">
      Quiz Complete!
    </h2>

    <p class="results-score-display">
      ${this.score}/${this.numberOfQuestions}
    </p>

    <p class="results-percentage">
      ${percentage}% Accuracy
    </p>

    ${
      isNewRecord
        ? `
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i>
        🎉 New High Score!
      </div>
      `
        : ""
    }

    <div class="leaderboard">

      <h4 class="leaderboard-title">
        <i class="fa-solid fa-trophy"></i>
        Leaderboard
      </h4>

      <ul class="leaderboard-list">

        ${highScores
          .map(
            (player, index) => `
              <li class="leaderboard-item">
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${player.name}</span>
                <span class="leaderboard-score">${player.percentage}%</span>
              </li>
            `
          )
          .join("")}

      </ul>

    </div>

    <div class="action-buttons">
      <button class="btn-restart">
        <i class="fa-solid fa-rotate-right"></i>
        Play Again
      </button>
    </div>

  </div>
  `;
}
}
