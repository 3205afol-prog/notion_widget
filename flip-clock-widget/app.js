const digits = [...document.querySelectorAll('.digit')];
const clock = document.getElementById('clock');
let previous = '';

function updateClock() {
  const now = new Date();
  const value = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  for (let i = 0; i < digits.length; i += 1) {
    const digit = digits[i];
    if (value[i] !== previous[i]) {
      const image = digit.querySelector('img');
      image.src = `characters/${value[i]}.png`;
      image.alt = '';
      digit.classList.remove('flip');
      void digit.offsetWidth;
      digit.classList.add('flip');
      digit.addEventListener('animationend', () => digit.classList.remove('flip'), { once: true });
    }
  }
  previous = value;
  clock.setAttribute('aria-label', `${value.slice(0, 2)}:${value.slice(2, 4)}`);
}
updateClock();
setInterval(updateClock, 1000);
