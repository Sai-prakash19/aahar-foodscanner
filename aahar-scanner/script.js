// Indian Food Nutrition Scanner
// Handles image upload, analysis via Netlify Functions (to avoid CORS), and results display

const uploadBtn = document.getElementById('uploadBtn');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const uploadSection = document.getElementById('uploadSection');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const changeImageBtn = document.getElementById('changeImageBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const resetBtn = document.getElementById('resetBtn');

let selectedFile = null;

// Upload button click
uploadBtn.addEventListener('click', () => {
    fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
    handleFileSelect(e.target.files[0]);
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
});

// Handle file selection
function handleFileSelect(file) {
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showError('Please select a valid image file');
        return;
    }
    
    selectedFile = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        uploadArea.classList.add('hidden');
        imagePreview.classList.remove('hidden');
        hideError();
    };
    reader.readAsDataURL(file);
}

// Change image
changeImageBtn.addEventListener('click', () => {
    fileInput.click();
});

// Analyze button
analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) return;
    
    setLoading(true);
    hideError();
    
    try {
        // Convert image to base64
        const base64Image = await fileToBase64(selectedFile);
        
        // Call Netlify Function (this avoids CORS issues)
        const response = await fetch('/.netlify/functions/analyze-food', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                image: base64Image
            })
        });
        
        if (!response.ok) {
            throw new Error('Analysis failed. Please try again.');
        }
        
        const data = await response.json();
        displayResults(data);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Failed to analyze image. Please try again.');
        setLoading(false);
    }
});

// Convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            // Remove data URL prefix
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Display results
function displayResults(data) {
    setLoading(false);
    
    // Hide upload section, show results
    uploadSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    
    // Food name and confidence
    document.getElementById('foodName').textContent = data.foodName || 'Unknown Dish';
    document.getElementById('confidence').textContent = data.confidence 
        ? `${(data.confidence * 100).toFixed(1)}% confidence`
        : '';
    
    // Nutrition values
    document.getElementById('calories').textContent = data.nutrition?.calories || '---';
    document.getElementById('protein').textContent = data.nutrition?.protein || '---';
    document.getElementById('carbs').textContent = data.nutrition?.carbs || '---';
    document.getElementById('fats').textContent = data.nutrition?.fats || '---';
    document.getElementById('fiber').textContent = data.nutrition?.fiber || '---';
    document.getElementById('sodium').textContent = data.nutrition?.sodium || '---';
    
    // Ingredients
    document.getElementById('ingredientsList').textContent = 
        data.ingredients?.join(', ') || 'Information not available';
    
    // Health insights
    document.getElementById('healthInsights').textContent = 
        data.healthInsights || 'No specific insights available';
}

// Reset button
resetBtn.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    previewImg.src = '';
    
    uploadArea.classList.remove('hidden');
    imagePreview.classList.add('hidden');
    resultsSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');
    hideError();
});

// Set loading state
function setLoading(loading) {
    const btnText = analyzeBtn.querySelector('.btn-text');
    const loader = analyzeBtn.querySelector('.loader');
    
    if (loading) {
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
        analyzeBtn.disabled = true;
    } else {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
        analyzeBtn.disabled = false;
    }
}

// Show error
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

// Hide error
function hideError() {
    errorMessage.classList.add('hidden');
}
