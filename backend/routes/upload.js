
const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.post('/', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const results = [];
    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            // Delete file after parsing to stay stateless
            fs.unlink(req.file.path, () => {});
            res.json({ tasks: results });
        })
        .on('error', (error) => {
            fs.unlink(req.file.path, () => {});
            res.status(500).json({ error: 'Failed to parse CSV' });
        });
});

// Multer error handling middleware
router.use((err, req, res, next) => {
    if (err) {
        return res.status(400).json({ error: 'File upload error' });
    }
    next();
});

module.exports = router;
