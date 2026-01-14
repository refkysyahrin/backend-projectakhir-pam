const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

// Import Routes
const authRoutes = require("./routes/auth");
const sayurRoutes = require("./routes/sayur");
const transaksiRoutes = require("./routes/transaksi"); // <--- BARU

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Folder Uploads Public
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/sayur", sayurRoutes);
app.use("/api/transaksi", transaksiRoutes); // <--- BARU (Daftarkan Rute Transaksi)

// Cek server
app.get("/", (req, res) => {
  res.send("Server YourTis Berjalan Mantap!");
});

app.listen(PORT, () => {
  console.log(`Server running di http://localhost:${PORT}`);
});
