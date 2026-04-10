const API = "http://localhost:5000"

// Update progress bar as user answers
document.querySelectorAll('input[type="radio"]').forEach(input => {
  input.addEventListener('change', () => {
    const name = input.name
    document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
      r.parentElement.classList.remove('selected')
    })
    input.parentElement.classList.add('selected')
    updateProgress()
  })
})

function updateProgress() {
  const total = 15
  const answered = new Set()
  document.querySelectorAll('input[type="radio"]:checked').forEach(r => {
    answered.add(r.name)
  })
  const pct = (answered.size / total) * 100
  document.getElementById('progress-fill').style.width = pct + '%'
}

function getVal(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`)
  return el ? el.value : null
}

function analyzeSkin() {
  // Check user is logged in
  const userEmail = localStorage.getItem("userEmail")
  if (!userEmail) {
    alert("Please sign in first to take the quiz.")
    window.location.href = "login.html"
    return
  }

  const questions = ['q1','q2','q3','q4','q5','q6','q7','q8','q9','q10','q11','q12','q13','product','q15']
  const missing = questions.filter(q => !getVal(q))

  if (missing.length > 0) {
    const errEl = document.getElementById('quiz-error')
    errEl.style.display = 'block'
    const firstMissing = document.querySelector(`input[name="${missing[0]}"]`)
    if (firstMissing) firstMissing.closest('.q-card').scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }

  document.getElementById('quiz-error').style.display = 'none'

  // ── SCORING ──
  let oily = 0, dry = 0, sensitive = 0, combo = 0
  let acneScore = 0, blackheadScore = 0, pigmentScore = 0, ageingScore = 0

  const q1 = getVal('q1')
  if (q1 === 'oily') oily += 3
  if (q1 === 'dry') dry += 3
  if (q1 === 'combo') { combo += 3; oily += 1; dry += 1 }

  const q2 = getVal('q2')
  if (q2 === 'frequent') { acneScore += 3; oily += 1 }
  if (q2 === 'sometimes') acneScore += 1

  const q3 = getVal('q3')
  if (q3 === 'large') oily += 2
  if (q3 === 'medium') oily += 1
  if (q3 === 'small') dry += 1

  const q4 = getVal('q4')
  if (q4 === 'often') sensitive += 3
  if (q4 === 'sometimes') sensitive += 1

  const q5 = getVal('q5')
  if (q5 === 'many') { blackheadScore += 2; oily += 1 }
  if (q5 === 'some') blackheadScore += 1

  const q6 = getVal('q6')
  if (q6 === 'shiny') oily += 2
  if (q6 === 'tzone') { combo += 2; oily += 1 }
  if (q6 === 'dull') dry += 2

  const q7 = getVal('q7')
  if (q7 === 'always') dry += 2
  if (q7 === 'sometimes') dry += 1

  const q8 = getVal('q8')
  if (q8 === 'yes') sensitive += 2
  if (q8 === 'sometimes') sensitive += 1

  const q9 = getVal('q9')
  if (q9 === 'many') pigmentScore += 2
  if (q9 === 'few') pigmentScore += 1

  const q11 = getVal('q11')
  if (q11 === 'yes') ageingScore += 2
  if (q11 === 'starting') ageingScore += 1

  const q12 = getVal('q12')
  if (q12 === 'acne') acneScore += 2
  if (q12 === 'dryness') dry += 2
  if (q12 === 'pigmentation') pigmentScore += 2
  if (q12 === 'ageing') ageingScore += 2
  if (q12 === 'oiliness') oily += 2
  if (q12 === 'sensitivity') sensitive += 2

  // ── DETERMINE SKIN TYPE ──
  const scores = { oily, dry, sensitive, combo }
  let skinType = 'normal'
  let maxScore = 0

  for (const [type, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      skinType = type
    }
  }

  // ── CONCERNS ──
  const concerns = []
  if (acneScore >= 2) concerns.push('Acne')
  if (blackheadScore >= 1) concerns.push('Blackheads')
  if (dry >= 3) concerns.push('Dryness')
  if (sensitive >= 2) concerns.push('Sensitivity')
  if (pigmentScore >= 1) concerns.push('Pigmentation')
  if (ageingScore >= 1) concerns.push('Anti-ageing')
  if (concerns.length === 0) concerns.push('General maintenance')

  const selectedProduct = getVal('product')

  // ── SAVE TO LOCALSTORAGE ──
  localStorage.setItem('skinType', skinType)
  localStorage.setItem('category', selectedProduct)
  localStorage.setItem('concerns', JSON.stringify(concerns))

  // ── SAVE TO DATABASE ──
  fetch(`${API}/history`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_email: userEmail,
      result_type: skinType,
      category_searched: selectedProduct
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log("History saved:", data)
  })
  .catch(err => {
    console.log("Could not save history:", err)
    // Non-blocking — still redirect to results even if save fails
  })

  // ── REDIRECT ──
  window.location.href = 'result.html'
}