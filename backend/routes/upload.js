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
            fs.unlinkSync(req.file.path);
            res.json({ tasks: results });
        })
        .on('error', (error) => {
            res.status(500).json({ error: 'Failed to parse CSV' });
        });
});

module.exports = router;
