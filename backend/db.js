const mysql = require("mysql2")

const db = mysql.createConnection({
  host:"localhost",
  user:"root",
  password:"shwe_s0407",
  database:"glow_guid_db"
})

db.connect(err=>{
  if(err){
    console.log(err)
  }else{
    console.log("MySQL Connected")
  }
})

module.exports = db