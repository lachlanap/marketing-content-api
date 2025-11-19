// DOM Elements
const contentForm = document.getElementById('contentForm');
const titleInput = document.getElementById('title');
const slugInput = document.getElementById('slug');
const contentInput = document.getElementById('content');
const readingTimeInput = document.getElementById('readingTime');
const featuredInput = document.getElementById('featured');
const imageInput = document.getElementById('imageInput');
const imageDropZone = document.getElementById('imageDropZone');
const imagePreview = document.getElementById('imagePreview');
const publishedContentDiv = document.getElementById('publishedContent');
const copyApiBtn = document.getElementById('copyApiBtn');

let selectedImage = null;

// Auto-generate slug from title
titleInput.addEventListener('input', (e) => {
    const slug = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    slugInput.value = slug;
});

// Image drag and drop
imageDropZone.addEventListener('click', () => {
    imageInput.click();
});

imageDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    imageDropZone.classList.add('drag-over');
});

imageDropZone.addEventListener('dragleave', () => {
    imageDropZone.classList.remove('drag-over');
});

imageDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    imageDropZone.classList.remove('drag-over');

    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleImageSelect(files[0]);
    }
});

imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleImageSelect(e.target.files[0]);
    }
});

function handleImageSelect(file) {
    selectedImage = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
}

// Form submission
contentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', titleInput.value);
    formData.append('slug', slugInput.value);
    formData.append('content', contentInput.value);
    formData.append('readingTime', readingTimeInput.value);
    formData.append('featured', featuredInput.checked);

    if (selectedImage) {
        formData.append('image', selectedImage);
    }

    try {
        const response = await fetch('/api/content', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            alert('Content published successfully!');
            contentForm.reset();
            imagePreview.innerHTML = '';
            selectedImage = null;
            loadPublishedContent();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Publish error:', error);
        alert('Failed to publish content');
    }
});

// Copy API URL
copyApiBtn.addEventListener('click', () => {
    const apiUrl = document.getElementById('apiEndpoint').textContent;
    navigator.clipboard.writeText(apiUrl);
    copyApiBtn.textContent = 'Copied!';
    setTimeout(() => {
        copyApiBtn.textContent = 'Copy URL';
    }, 2000);
});

// Load and display published content
async function loadPublishedContent() {
    try {
        const response = await fetch('/api/content');
        const content = await response.json();

        publishedContentDiv.innerHTML = '';

        if (content.length === 0) {
            publishedContentDiv.innerHTML = '<p style="color: #666; text-align: center;">No content published yet</p>';
            return;
        }

        content.forEach(item => {
            const contentItem = document.createElement('div');
            contentItem.className = 'content-item' + (item.featured ? ' featured' : '');

            contentItem.innerHTML = `
                <div class="content-header">
                    <div class="content-title">${item.title}</div>
                    <div class="content-meta">
                        <span class="content-slug">/${item.slug}</span>
                        <span>${item.readingTime} min read</span>
                    </div>
                </div>
                <div class="content-body">${item.content.substring(0, 150)}${item.content.length > 150 ? '...' : ''}</div>
                ${item.image ? `<div class="content-image"><img src="${item.image}" alt="${item.title}"></div>` : ''}
            `;

            publishedContentDiv.appendChild(contentItem);
        });
    } catch (error) {
        console.error('Failed to load content:', error);
    }
}

// Load content on page load
loadPublishedContent();
