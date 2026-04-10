const API = "http://localhost:5000"

function showError(msg) {
  const el = document.getElementById("error-msg")
  if (el) {
    el.textContent = msg
    el.style.display = "block"
  }
}

function hideError() {
  const el = document.getElementById("error-msg")
  if (el) el.style.display = "none"
}

function register() {
  hideError()

  const name = document.getElementById("name").value.trim()
  const email = document.getElementById("email").value.trim()
  const password = document.getElementById("password").value

  if (!name || !email || !password) {
    showError("Please fill in all fields.")
    return
  }

  if (password.length < 8) {
    showError("Password must be at least 8 characters.")
    return
  }

  fetch(`${API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      showError(data.error)
    } else {
      // Redirect to login after successful registration
      alert("Account created! Please sign in.")
      window.location.href = "login.html"
    }
  })
  .catch(() => showError("Could not connect to server. Please try again."))
}

function login() {
  hideError()

  const email = document.getElementById("email").value.trim()
  const password = document.getElementById("password").value

  if (!email || !password) {
    showError("Please enter your email and password.")
    return
  }

  fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      showError(data.error)
    } else {
      // Save user info to localStorage
      localStorage.setItem("user", JSON.stringify(data.user))
      localStorage.setItem("userEmail", data.user.email)
      localStorage.setItem("userName", data.user.username)
      // ✅ Go to HOME PAGE after login (not quiz)
      window.location.href = "index.html"
    }
  })
  .catch(() => showError("Could not connect to server. Please try again."))
}