const express = require("express");
const router = express.Router();
const db = require("../db");
const multer = require("multer");
const path = require("path");

// Konfigurasi Multer (Upload Gambar)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// 1. TAMBAH SAYUR (POST)
router.post("/tambah", upload.single("gambar"), (req, res) => {
  const { id_petani, nama_sayur, harga, stok, deskripsi } = req.body;

  if (!req.file)
    return res.status(400).json({ message: "Gambar wajib diupload!" });

  const sql = `INSERT INTO tb_sayur (id_petani, nama_sayur, harga, stok, deskripsi, gambar) VALUES (?, ?, ?, ?, ?, ?)`;
  const values = [
    id_petani,
    nama_sayur,
    harga,
    stok,
    deskripsi,
    req.file.filename,
  ];

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Gagal menambah sayur" });
    res.status(201).json({
      message: "Sayur berhasil ditambahkan!",
      id_sayur: result.insertId,
    });
  });
});

// 2. LIHAT SEMUA SAYUR (GET)
router.get("/", (req, res) => {
  const sql = `
        SELECT tb_sayur.*, tb_users.username AS nama_petani, tb_users.alamat 
        FROM tb_sayur 
        JOIN tb_users ON tb_sayur.id_petani = tb_users.id_user
    `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Error server" });
    res.status(200).json(results);
  });
});

// 3. EDIT SAYUR (PUT)
router.put("/:id_sayur", upload.single("gambar"), (req, res) => {
  const id_sayur = req.params.id_sayur;
  const { nama_sayur, harga, stok, deskripsi } = req.body;

  let sql, values;
  if (req.file) {
    sql = `UPDATE tb_sayur SET nama_sayur=?, harga=?, stok=?, deskripsi=?, gambar=? WHERE id_sayur=?`;
    values = [nama_sayur, harga, stok, deskripsi, req.file.filename, id_sayur];
  } else {
    sql = `UPDATE tb_sayur SET nama_sayur=?, harga=?, stok=?, deskripsi=? WHERE id_sayur=?`;
    values = [nama_sayur, harga, stok, deskripsi, id_sayur];
  }

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Gagal update sayur" });
    res.status(200).json({ message: "Data sayur berhasil diupdate!" });
  });
});

// 4. HAPUS SAYUR (DELETE)
router.delete("/:id_sayur", (req, res) => {
  const sql = `DELETE FROM tb_sayur WHERE id_sayur = ?`;
  db.query(sql, [req.params.id_sayur], (err, result) => {
    if (err) return res.status(500).json({ message: "Gagal menghapus sayur" });
    res.status(200).json({ message: "Sayur berhasil dihapus!" });
  });
});

module.exports = router;
