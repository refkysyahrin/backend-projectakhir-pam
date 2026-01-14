const express = require("express");
const router = express.Router();
const db = require("../db");

// --- REGISTER ---
router.post("/register", (req, res) => {
  const { username, email, password, role, no_hp, alamat } = req.body;

  if (!username || !email || !password || !role || !no_hp || !alamat) {
    return res.status(400).json({ message: "Data tidak lengkap!" });
  }

  const sql = `INSERT INTO tb_users (username, email, password, role, no_hp, alamat) VALUES (?, ?, ?, ?, ?, ?)`;
  const values = [username, email, password, role, no_hp, alamat];

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Email sudah terdaftar!" });
      }
      return res.status(500).json({ message: "Gagal daftar akun" });
    }
    res
      .status(201)
      .json({ message: "Registrasi Berhasil!", id_user: result.insertId });
  });
});

// --- LOGIN ---
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = `SELECT * FROM tb_users WHERE email = ? AND password = ?`;

  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).json({ message: "Error server" });

    if (results.length > 0) {
      res.status(200).json({
        message: "Login Berhasil",
        data: results[0],
      });
    } else {
      res.status(401).json({ message: "Email atau Password Salah!" });
    }
  });
});

module.exports = router;
