// routes/transaksi.js
const express = require("express");
const router = express.Router();
const db = require("../db");

// ==========================================
// 1. API CHECKOUT (PEMBELI MEMBUAT PESANAN)
// Endpoint: POST /api/transaksi/checkout
// ==========================================
router.post("/checkout", (req, res) => {
  // Data yang dikirim dari Android
  const { id_pembeli, total_bayar, metode_kirim, metode_bayar, items } =
    req.body;

  // items adalah Array, contoh: [{id_sayur: 1, qty: 2, subtotal: 30000}, ...]

  // 1. Buat ID Transaksi Unik (Format: TRX-AngkaAcak)
  const id_transaksi = "TRX-" + Date.now();

  // 2. Simpan Data Utama ke 'tb_transaksi'
  const sqlTransaksi = `INSERT INTO tb_transaksi (id_transaksi, id_pembeli, total_bayar, metode_kirim, metode_bayar, status) VALUES (?, ?, ?, ?, ?, 'Pending')`;
  const valuesTransaksi = [
    id_transaksi,
    id_pembeli,
    total_bayar,
    metode_kirim,
    metode_bayar,
  ];

  db.query(sqlTransaksi, valuesTransaksi, (err, result) => {
    if (err) {
      console.error(err);
      return res
        .status(500)
        .json({ message: "Gagal membuat transaksi header" });
    }

    // 3. Simpan Detail Belanja & Kurangi Stok (Looping)
    // Kita pakai Promise agar sistem menunggu semua item selesai diproses
    const promises = items.map((item) => {
      return new Promise((resolve, reject) => {
        // A. Masukkan ke tb_detail_transaksi
        const sqlDetail = `INSERT INTO tb_detail_transaksi (id_transaksi, id_sayur, qty, subtotal) VALUES (?, ?, ?, ?)`;
        db.query(
          sqlDetail,
          [id_transaksi, item.id_sayur, item.qty, item.subtotal],
          (err) => {
            if (err) return reject(err);

            // B. Kurangi Stok di tb_sayur (REQ-TRX-04)
            const sqlUpdateStok = `UPDATE tb_sayur SET stok = stok - ? WHERE id_sayur = ?`;
            db.query(sqlUpdateStok, [item.qty, item.id_sayur], (err) => {
              if (err) return reject(err);
              resolve();
            });
          }
        );
      });
    });

    // Tunggu semua item selesai disimpan
    Promise.all(promises)
      .then(() => {
        res.status(201).json({
          message: "Transaksi Berhasil!",
          id_transaksi: id_transaksi,
        });
      })
      .catch((error) => {
        console.error(error);
        res.status(500).json({ message: "Gagal memproses detail item" });
      });
  });
});

// ==========================================
// 2. API RIWAYAT PESANAN (UNTUK PEMBELI)
// Endpoint: GET /api/transaksi/pembeli/:id_user
// ==========================================
router.get("/pembeli/:id_pembeli", (req, res) => {
  const sql = `SELECT * FROM tb_transaksi WHERE id_pembeli = ? ORDER BY tgl_transaksi DESC`;
  db.query(sql, [req.params.id_pembeli], (err, results) => {
    if (err) return res.status(500).json({ message: "Error server" });
    res.status(200).json(results);
  });
});

// ==========================================
// 3. API MONITORING PESANAN MASUK (UNTUK PETANI)
// Endpoint: GET /api/transaksi/petani (Melihat semua pesanan)
// ==========================================
router.get("/petani", (req, res) => {
  // Mengambil transaksi beserta nama pembelinya
  const sql = `
        SELECT tb_transaksi.*, tb_users.username AS nama_pembeli 
        FROM tb_transaksi 
        JOIN tb_users ON tb_transaksi.id_pembeli = tb_users.id_user 
        ORDER BY tgl_transaksi DESC
    `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Error server" });
    res.status(200).json(results);
  });
});

module.exports = router;
