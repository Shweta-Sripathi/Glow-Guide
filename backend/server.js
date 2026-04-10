const express = require("express")
const cors = require("cors")
const bcrypt = require("bcrypt")
const db = require("./db")

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.json({ message: "Glow Guid Server Running" })
})


// ================= REGISTER =================
app.post("/register", async (req, res) => {

  console.log("REGISTER ROUTE HIT")

  const { name, email, password } = req.body

  try {

    const hash = await bcrypt.hash(password, 10)

    const sql = "INSERT INTO users (username, email, password) VALUES (?,?,?)"

    db.query(sql, [name, email, hash], (err, result) => {

      if (err) {
        console.log(err)
        return res.status(500).json(err)
      }

      res.json({ message: "User registered successfully" })

    })

  } catch (error) {
    console.log(error)
    res.status(500).json(error)
  }

})


// ================= LOGIN =================
app.post("/login", (req, res) => {

  const { email, password } = req.body

  const sql = "SELECT * FROM users WHERE email=?"

  db.query(sql, [email], async (err, result) => {

    if (err) return res.status(500).json(err)

    if (result.length === 0) {
      return res.json({ error: "User not found" })
    }

    const user = result[0]

    const match = await bcrypt.compare(password, user.password)

    if (!match) {
      return res.json({ error: "Wrong password" })
    }

    res.json({ message: "Login successful", user: user })

  })

})


// ================= PRODUCTS FILTER =================
app.get("/products", (req, res) => {

  const skin = req.query.skin
  const category = req.query.category

  console.log("Skin:", skin)
  console.log("Category:", category)

  const sql = `
  SELECT * FROM products
  WHERE LOWER(skin_type)=LOWER(?) 
  AND LOWER(category)=LOWER(?)
  `

  db.query(sql, [skin, category], (err, result) => {

    if (err) {
      console.log(err)
      return res.status(500).json(err)
    }

    res.json(result)

  })

})


// ================= SAVE HISTORY =================
// Called after quiz is completed — saves result to history table
app.post("/history", (req, res) => {

  const { user_email, result_type, category_searched } = req.body

  if (!user_email || !result_type || !category_searched) {
    return res.status(400).json({ error: "Missing required fields" })
  }

  const sql = `
    INSERT INTO history (user_email, result_type, category_searched)
    VALUES (?, ?, ?)
  `

  db.query(sql, [user_email, result_type, category_searched], (err, result) => {

    if (err) {
      console.log("History save error:", err)
      return res.status(500).json(err)
    }

    res.json({ message: "History saved", id: result.insertId })

  })

})


// ================= GET HISTORY =================
// Returns all quiz history for a given user email
app.get("/history", (req, res) => {

  const email = req.query.email

  if (!email) {
    return res.status(400).json({ error: "Email is required" })
  }

  const sql = `
    SELECT * FROM history
    WHERE user_email = ?
    ORDER BY created_at DESC
  `

  db.query(sql, [email], (err, result) => {

    if (err) {
      console.log("History fetch error:", err)
      return res.status(500).json(err)
    }

    res.json(result)

  })

})


// ================= START SERVER =================
app.listen(5000, () => {
  console.log("Server running on port 5000")
})