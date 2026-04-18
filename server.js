const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());

const uploadDir = "uploads/";

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// file filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb("Invalid file type", false);
  }
};

// upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter
});

// Upload API
app.post("/upload", upload.single("file"), (req, res) => {
  const file = req.file;

  const sql = "INSERT INTO files (fileName,fileType,filePath,size) VALUES (?,?,?,?)";

  db.query(
    sql,
    [file.filename, file.mimetype, file.path, file.size],
    (err, result) => {
      if (err) return res.status(500).send(err);

      res.json({
        message: "File uploaded",
        file: file
      });
    }
  );
});

// Get File
app.get("/file/:id", (req, res) => {
  const sql = "SELECT * FROM files WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).send(err);

    const file = result[0];
    res.download(file.filePath);
  });
});

// Delete File
app.delete("/file/:id", (req, res) => {
  const sql = "SELECT * FROM files WHERE id=?";

  db.query(sql, [req.params.id], (err, result) => {
    const file = result[0];

    fs.unlinkSync(file.filePath);

    db.query("DELETE FROM files WHERE id=?", [req.params.id]);

    res.send("File deleted");
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000  http://localhost:3000");
});