
// The endpoint accepts five exchanges. Keep the latest comparison in sequence
// even when it would otherwise fall outside the recent conversation.
export class OrionHistory {
  #turns = [];
  #comparison;

  remember(question, answer) {
    this.#turns.push({ question, answer });
    if (this.#turns.length > 5) {
      this.#turns.splice(this.#turns[0] === this.#comparison ? 1 : 0, 1);
    }
  }

  // Accept only the response. Never replay the submitted document in chat.
  rememberComparison(answer) {
    this.#turns = this.#turns.filter(turn => turn !== this.#comparison);
    this.remember('Role Explorer: compare the submitted job description with Cain’s portfolio.', answer);
    this.#comparison = this.#turns.at(-1);
  }

  messages() {
    return this.#turns.flatMap(({ question, answer }) => [
      { role: 'user', content: question },
      { role: 'assistant', content: answer },
    ]);
  }

  clear() {
    this.#turns = [];
    this.#comparison = undefined;
  }
}
