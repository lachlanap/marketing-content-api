const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for Framer to access the API
app.use(cors());

// Create necessary directories
const uploadsDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

// Path to content JSON file
const contentFilePath = path.join(dataDir, 'content.json');

// Initialize content file if it doesn't exist
if (!fs.existsSync(contentFilePath)) {
    fs.writeFileSync(contentFilePath, JSON.stringify([]), 'utf8');
}

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for images
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'image') {
            // Accept images only
            if (file.mimetype.startsWith('image/')) {
                cb(null, true);
            } else {
                cb(new Error('Only image files are allowed'));
            }
        } else {
            cb(null, true);
        }
    }
});

// Serve static files
app.use(express.static(__dirname));
app.use('/uploads', express.static(uploadsDir));

// Helper function to read content
function readContent() {
    try {
        const data = fs.readFileSync(contentFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading content:', error);
        return [];
    }
}

// Helper function to write content
function writeContent(content) {
    try {
        fs.writeFileSync(contentFilePath, JSON.stringify(content, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error writing content:', error);
        return false;
    }
}

// API: Get all content (for Framer)
app.get('/api/content', (req, res) => {
    const content = readContent();
    res.json(content);
});

// API: Get single content by slug (for Framer)
app.get('/api/content/:slug', (req, res) => {
    const content = readContent();
    const item = content.find(c => c.slug === req.params.slug);

    if (!item) {
        return res.status(404).json({ error: 'Content not found' });
    }

    res.json(item);
});

// API: Get featured content only (for Framer)
app.get('/api/content/featured/all', (req, res) => {
    const content = readContent();
    const featured = content.filter(c => c.featured);
    res.json(featured);
});

// API: Create new content
app.post('/api/content', upload.single('image'), (req, res) => {
    try {
        const { title, slug, content, readingTime, featured } = req.body;

        // Validation
        if (!title || !slug || !content || !readingTime) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const allContent = readContent();

        // Check if slug already exists
        if (allContent.some(c => c.slug === slug)) {
            return res.status(400).json({ error: 'Slug already exists' });
        }

        // Create new content item
        const newContent = {
            id: Date.now().toString(),
            title,
            slug,
            content,
            readingTime: parseInt(readingTime),
            featured: featured === 'true',
            image: req.file ? `/uploads/${req.file.filename}` : null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        allContent.unshift(newContent); // Add to beginning
        writeContent(allContent);

        res.json({
            message: 'Content created successfully',
            content: newContent
        });
    } catch (error) {
        console.error('Error creating content:', error);
        res.status(500).json({ error: 'Failed to create content' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Marketing Content Dashboard is running!`);
    console.log(`\n📍 Local URL: http://localhost:${PORT}`);
    console.log(`\n📡 API Endpoints for Framer:`);
    console.log(`   • All content: http://localhost:${PORT}/api/content`);
    console.log(`   • Single item: http://localhost:${PORT}/api/content/:slug`);
    console.log(`   • Featured only: http://localhost:${PORT}/api/content/featured/all`);
    console.log(`\n💡 Open your browser and navigate to http://localhost:${PORT}\n`);
});
