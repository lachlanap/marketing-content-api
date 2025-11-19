# Framer Integration Setup Guide

This guide will help you connect your Marketing Content Dashboard to Framer and display your content on your Framer website.

## Table of Contents
1. [Starting Your Dashboard](#starting-your-dashboard)
2. [Publishing Content](#publishing-content)
3. [Connecting to Framer](#connecting-to-framer)
4. [Framer Code Examples](#framer-code-examples)
5. [Troubleshooting](#troubleshooting)

---

## Starting Your Dashboard

### 1. Start the Server

Open your terminal in the `apptest` folder and run:

```bash
npm start
```

You should see:
```
🚀 Marketing Content Dashboard is running!

📍 Local URL: http://localhost:3000

📡 API Endpoints for Framer:
   • All content: http://localhost:3000/api/content
   • Single item: http://localhost:3000/api/content/:slug
   • Featured only: http://localhost:3000/api/content/featured/all

💡 Open your browser and navigate to http://localhost:3000
```

### 2. Open the Dashboard

Navigate to `http://localhost:3000` in your browser.

---

## Publishing Content

### Fill in the Form

1. **Title**: Enter your marketing content title (e.g., "How to Grow Your Business")
2. **Slug**: Auto-generated from title, but you can customize it (e.g., "how-to-grow-your-business")
3. **Content**: Write your marketing content
4. **Reading Time**: Enter estimated reading time in minutes (e.g., 5)
5. **Featured**: Toggle ON if this is featured content
6. **Image** (optional): Drag and drop or click to upload a featured image

### Publish

Click "Publish Content" to save your content. It will immediately appear in the "Published Content" section below.

---

## Connecting to Framer

### Understanding the API

Your content is now available via REST API at:
- **All content**: `http://localhost:3000/api/content`
- **Single item**: `http://localhost:3000/api/content/your-slug`
- **Featured only**: `http://localhost:3000/api/content/featured/all`

### Important: Making Your API Accessible to Framer

Since Framer websites are hosted online and your API is running locally, you have two options:

#### Option 1: For Testing Only (Using localhost)
This only works while testing on the same computer where the server is running.

#### Option 2: Deploy Your API (Recommended for Production)
To make your content available to a published Framer site, you'll need to deploy your API to a hosting service like:
- **Vercel** (easiest)
- **Render**
- **Railway**
- **Heroku**

For now, let's use localhost for testing.

---

## Framer Code Examples

### Example 1: Display All Content

In Framer, add a **Code Component** or use the **Fetch** feature:

```javascript
import { useState, useEffect } from "react"

export default function ContentList() {
    const [content, setContent] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch("http://localhost:3000/api/content")
            .then(res => res.json())
            .then(data => {
                setContent(data)
                setLoading(false)
            })
            .catch(error => {
                console.error("Error fetching content:", error)
                setLoading(false)
            })
    }, [])

    if (loading) return <div>Loading...</div>

    return (
        <div style={{ padding: "20px" }}>
            {content.map((item) => (
                <div
                    key={item.id}
                    style={{
                        marginBottom: "30px",
                        padding: "20px",
                        border: "1px solid #eee",
                        borderRadius: "10px"
                    }}
                >
                    <h2>{item.title}</h2>
                    <p style={{ color: "#666" }}>
                        {item.readingTime} min read
                    </p>
                    <p>{item.content}</p>
                    {item.image && (
                        <img
                            src={`http://localhost:3000${item.image}`}
                            alt={item.title}
                            style={{ maxWidth: "100%", borderRadius: "8px" }}
                        />
                    )}
                </div>
            ))}
        </div>
    )
}
```

### Example 2: Display Featured Content Only

```javascript
import { useState, useEffect } from "react"

export default function FeaturedContent() {
    const [featured, setFeatured] = useState([])

    useEffect(() => {
        fetch("http://localhost:3000/api/content/featured/all")
            .then(res => res.json())
            .then(data => setFeatured(data))
            .catch(error => console.error("Error:", error))
    }, [])

    return (
        <div style={{ display: "grid", gap: "20px", padding: "20px" }}>
            {featured.map((item) => (
                <div
                    key={item.id}
                    style={{
                        background: "linear-gradient(135deg, #fff9e6 0%, #f8f9fa 100%)",
                        padding: "30px",
                        borderRadius: "15px",
                        borderLeft: "4px solid gold"
                    }}
                >
                    <h2>{item.title}</h2>
                    <p>{item.content}</p>
                </div>
            ))}
        </div>
    )
}
```

### Example 3: Display Single Content by Slug

```javascript
import { useState, useEffect } from "react"

export default function SingleContent({ slug = "your-slug-here" }) {
    const [content, setContent] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch(`http://localhost:3000/api/content/${slug}`)
            .then(res => res.json())
            .then(data => {
                setContent(data)
                setLoading(false)
            })
            .catch(error => {
                console.error("Error:", error)
                setLoading(false)
            })
    }, [slug])

    if (loading) return <div>Loading...</div>
    if (!content) return <div>Content not found</div>

    return (
        <article style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px" }}>
            <h1 style={{ fontSize: "3em", marginBottom: "10px" }}>
                {content.title}
            </h1>
            <div style={{ color: "#666", marginBottom: "30px" }}>
                {content.readingTime} min read
            </div>
            {content.image && (
                <img
                    src={`http://localhost:3000${content.image}`}
                    alt={content.title}
                    style={{
                        width: "100%",
                        height: "400px",
                        objectFit: "cover",
                        borderRadius: "10px",
                        marginBottom: "30px"
                    }}
                />
            )}
            <div style={{ fontSize: "1.2em", lineHeight: "1.8" }}>
                {content.content}
            </div>
        </article>
    )
}
```

---

## Setting Up in Framer (Step-by-Step)

### Method 1: Using Code Components

1. **Open your Framer project**
2. Click the **Assets** panel on the left
3. Click **Code** tab
4. Click **"+ New Code File"**
5. Name it `ContentList` (or any name you prefer)
6. **Paste one of the code examples above**
7. **Drag the component onto your canvas** from the Assets panel
8. Your content will now display!

### Method 2: Using Framer's Built-in Fetch

1. **Add a component** (like a Stack or Frame)
2. Open the **Component Properties**
3. Look for **Data** or **Fetch** option
4. Enter your API URL: `http://localhost:3000/api/content`
5. Map the data fields to your component

---

## Data Structure Reference

Your API returns content in this format:

```json
[
  {
    "id": "1234567890",
    "title": "How to Grow Your Business",
    "slug": "how-to-grow-your-business",
    "content": "Your marketing content here...",
    "readingTime": 5,
    "featured": true,
    "image": "/uploads/1234567890.jpg",
    "createdAt": "2025-01-15T10:30:00.000Z",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  }
]
```

### Available Fields:
- `id` - Unique identifier
- `title` - Content title
- `slug` - URL-friendly version of title
- `content` - The main content text
- `readingTime` - Reading time in minutes (number)
- `featured` - Whether content is featured (boolean)
- `image` - Image path (string or null)
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

---

## Troubleshooting

### Issue: "Failed to fetch" error in Framer

**Solution**: This is likely a CORS issue. Make sure:
1. Your server is running (`npm start`)
2. CORS is enabled in the server (already configured)
3. You're using the correct URL

### Issue: Images not displaying

**Solution**: Make sure to include the full URL for images:
```javascript
src={`http://localhost:3000${item.image}`}
```

### Issue: Content not updating in Framer

**Solution**:
1. Hard refresh your Framer preview (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
2. Check the browser console for errors

### Issue: Want to deploy to production

**Solution**:
1. Deploy your API to Vercel/Render/Railway
2. Update all `http://localhost:3000` references to your production URL
3. Ensure CORS is properly configured for your Framer domain

---

## Next Steps

### For Production Deployment:

1. **Deploy your API** to a hosting service
2. **Update URLs** in Framer code from localhost to your production URL
3. **Set up a database** (optional) - Replace JSON file storage with MongoDB, PostgreSQL, etc.
4. **Add authentication** (optional) - Protect your content creation endpoint

### Adding More Features:

- Edit/Delete content functionality
- Categories and tags
- Search functionality
- Pagination
- Content scheduling
- Multiple image support

---

## Support

If you run into issues:
1. Check the browser console for error messages
2. Check your terminal where the server is running for errors
3. Verify your API is accessible by visiting the URL directly in your browser

**API Health Check**: Visit `http://localhost:3000/api/content` in your browser - you should see a JSON array of your content.

---

## Quick Reference

### Start Server
```bash
npm start
```

### API Endpoints
- All content: `http://localhost:3000/api/content`
- Single item: `http://localhost:3000/api/content/:slug`
- Featured only: `http://localhost:3000/api/content/featured/all`

### Content Fields
- title (required)
- slug (required)
- content (required)
- readingTime (required)
- featured (boolean)
- image (optional)

---

Happy coding! 🚀
