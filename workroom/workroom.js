(() => {
  const examples = {
    calculator: ['Calculator', 'Repair reset, decimal entry and division-by-zero behaviour.'],
    website: ['Task list', 'Check persistence, modal focus and a narrow-screen layout.'],
    tracker: ['Job tracker', 'Explore retries, worker updates and repeatable migrations.']
  };
  const choices = document.querySelectorAll('[data-scenario]');
  const name = document.querySelector('#demo-name');
  const description = document.querySelector('#demo-description');
  if (!name || !description) return;
  choices.forEach((button) => button.addEventListener('click', () => {
    const example = examples[button.dataset.scenario];
    if (!example) return;
    choices.forEach((choice) => {
      const selected = choice === button;
      choice.classList.toggle('is-active', selected);
      choice.setAttribute('aria-pressed', String(selected));
    });
    name.textContent = example[0];
    description.textContent = example[1];
  }));
})();
