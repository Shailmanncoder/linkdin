
  // Force login first
  const user = localStorage.getItem("loggedInUser");

  if (!user) {
    // not signed in → redirect to login
    window.location.href = "login.html";
  } else {
    // if logged in → show logout button
    const authBox = document.getElementById("authLinks");
    if (authBox) {
      authBox.innerHTML = `<button class="logout-btn" onclick="logout()">⎋ Logout</button>`;
    }
  }

  function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html"; // go back to login
  }
const chessBtn = document.getElementById("chessBtn");
const timerMsg = document.getElementById("timerMsg");
const alertMsg = document.getElementById("alertMsg");

const PLAY_TIME = 30 * 60 * 1000; // 30 minutes
let winRef = null;
let interval = null;

// Load remaining time or default
let remainingTime = parseInt(localStorage.getItem("remainingTime")) || PLAY_TIME;

// If time expired earlier → lock + start unlock countdown
if (localStorage.getItem("chessExpired") === "true") {
  alertMsg.textContent = "⏰ Your 30 minutes are over!";
  disableButton(true);
  startUnlockCountdown();
} else {
  // Show paused state if not expired
  if (remainingTime < PLAY_TIME) {
    timerMsg.textContent = `⏸️ Timer paused: ${formatTime(remainingTime)}`;
  }
}

chessBtn.addEventListener("click", function(e) {
  e.preventDefault();
  if (chessBtn.classList.contains("disabled")) return;

  // Open Chess.com
  winRef = window.open("https://www.chess.com/home", "_blank");

  // Start or resume countdown
  startCountdown();
});

function disableButton(permanent) {
  if (permanent) {
    chessBtn.classList.add("disabled");
    chessBtn.textContent = "Come back tomorrow";
  } else {
    chessBtn.classList.remove("disabled");
    chessBtn.textContent = "Play Chess";
  }
}

// Format game timer (MM:SS)
function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Format unlock countdown (HH:MM:SS)
function formatUnlock(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
}

// Main countdown for today’s session
function startCountdown() {
  clearInterval(interval);
  const startTime = Date.now();
  const endTime = startTime + remainingTime;

  interval = setInterval(() => {
    const now = Date.now();
    remainingTime = endTime - now;
    localStorage.setItem("remainingTime", remainingTime);

    // If Chess closed early → pause
    if (winRef && winRef.closed && remainingTime > 0) {
      clearInterval(interval);
      timerMsg.textContent = `⏸️ Timer paused: ${formatTime(remainingTime)}`;
      disableButton(false);
      return;
    }

    if (remainingTime <= 0) {
      clearInterval(interval);
      disableButton(true);

      // Save expired state
      localStorage.setItem("chessExpired", "true");
      localStorage.removeItem("remainingTime");

      // Close Chess tab
      if (winRef && !winRef.closed) {
        winRef.close();
      }

      location.reload(); // show unlock countdown
    } else {
      timerMsg.textContent = `⏳ Time left today: ${formatTime(remainingTime)}`;
    }
  }, 1000);
}

// Countdown until midnight unlock
function startUnlockCountdown() {
  function updateUnlock() {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0); // next midnight
    const diff = midnight - now;

    if (diff > 0) {
      timerMsg.textContent = `🔒 Unlocks in: ${formatUnlock(diff)}`;
    } else {
      // Reset at midnight
      localStorage.removeItem("chessExpired");
      remainingTime = PLAY_TIME;
      disableButton(false);
      timerMsg.textContent = "";
      alertMsg.textContent = "";
      clearInterval(unlockInterval);
    }
  }
  updateUnlock();
  const unlockInterval = setInterval(updateUnlock, 1000);
}
// Prevent all # links from jumping to top
document.querySelectorAll('a[href="#"]').forEach(link => {
  link.addEventListener('click', e => e.preventDefault());
});

// Dropdown toggle + arrow direction
document.querySelectorAll('.dropdown-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.stopPropagation(); // prevent closing instantly
    const dropdown = this.parentElement;
    dropdown.classList.toggle("show");
    const arrow = this.querySelector(".arrow");
    if (arrow) {
      arrow.textContent = dropdown.classList.contains("show") ? "▴" : "▾";
    }
  });
});

// Close dropdown when clicking outside
window.addEventListener('click', function(e) {
  document.querySelectorAll('.dropdown').forEach(drop => {
    if (!drop.contains(e.target)) {
      drop.classList.remove("show");
      const arrow = drop.querySelector(".arrow");
      if (arrow) arrow.textContent = "▾";
    }
  });
});
let slides = document.querySelectorAll(".slide");
let dotsContainer = document.querySelector(".dots");
let current = 0;
let autoPlay;

// Create dots
slides.forEach((_, i) => {
  let dot = document.createElement("span");
  dot.classList.add("dot");
  if (i === 0) dot.classList.add("active");
  dot.addEventListener("click", () => showSlide(i));
  dotsContainer.appendChild(dot);
});
let dots = document.querySelectorAll(".dot");

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.remove("active");
    dots[i].classList.remove("active");
    if (i === index) {
      slide.classList.add("active");
      dots[i].classList.add("active");
    }
  });
  current = index;
}

// Zone clicks
document.querySelector(".click-zone.left").addEventListener("click", () => {
  current = (current - 1 + slides.length) % slides.length;
  showSlide(current);
});
document.querySelector(".click-zone.right").addEventListener("click", () => {
  current = (current + 1) % slides.length;
  showSlide(current);
});

// Auto play
function startAutoPlay() {
  autoPlay = setInterval(() => {
    current = (current + 1) % slides.length;
    showSlide(current);
  }, 5000);
}
function stopAutoPlay() { clearInterval(autoPlay); }

document.querySelector(".slider-container").addEventListener("mouseenter", stopAutoPlay);
document.querySelector(".slider-container").addEventListener("mouseleave", startAutoPlay);

startAutoPlay();
