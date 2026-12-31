// The switch between 100 g and a serving. Both amounts are already in the table.
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-per]'); if (!b) return;
  b.closest('.cmpbox')!.classList.toggle('serving', b.dataset.per === 'serving');
  b.parentElement!.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
});
