require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");
const streamifier = require("streamifier");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

// SỬA 1: Bỏ chữ "public", thay bằng __dirname (nghĩa là thư mục hiện tại)
// Server sẽ phục vụ các file tĩnh (css, js, html) nằm ngay tại thư mục gốc
app.use(express.static(__dirname));

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });

  const uploadStream = cloudinary.uploader.upload_stream(
    { folder: "upload_master", resource_type: "auto" },
    (error, result) => {
      if (error) return res.status(500).json({ error: "Error uploading" });
      res.json({
        success: true,
        view: result.secure_url,
        direct: result.secure_url,
        fileName: req.file.originalname,
        // Nếu muốn chức năng xóa sau này, bạn nên thêm dòng: public_id: result.public_id
      });
    }
  );
  streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
});

// SỬA 2: Trả về file index.html nằm ngay tại thư mục gốc
app.get("/", (req, res) => {
  // Bỏ chữ "public" trong đường dẫn đi
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(port, () => {
  console.log(`Server đang chạy tại port ${port}`);
});
