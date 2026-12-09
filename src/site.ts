const search = document.querySelector<HTMLInputElement>('#course-search');
const empty = document.querySelector<HTMLElement>('#course-empty');
const count = document.querySelector<HTMLElement>('#course-count');

if (search && empty && count) {
  const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'));
  search.addEventListener('input', () => {
    const terms = search.value.toLowerCase().trim().replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const stage of stages) {
      const cards = Array.from(stage.querySelectorAll<HTMLElement>('[data-course]'));
      let stageCount = 0;
      for (const card of cards) {
        const label = card.dataset.search!.toLowerCase();
        card.hidden = !terms.every((term) => label.includes(term));
        if (!card.hidden) stageCount++;
      }
      stage.hidden = stageCount === 0;
      visible += stageCount;
    }
    count.textContent = `${visible} ${visible === 1 ? 'course' : 'courses'}`;
    empty.hidden = visible > 0;
  });
}
