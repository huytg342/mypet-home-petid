const checkboxes = [...document.querySelectorAll('[data-check]')];
const progress = document.querySelector('#guide-progress');

function updateProgress() {
  const done = checkboxes.filter((item) => item.checked).length;
  progress.textContent = `${done}/${checkboxes.length} đã sẵn sàng`;
}

checkboxes.forEach((item) => item.addEventListener('change', updateProgress));
document.querySelector('#guide-print').addEventListener('click', () => window.print());
updateProgress();
