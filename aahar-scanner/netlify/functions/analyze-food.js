// Netlify Function to analyze food images using Hugging Face API
// This function acts as a proxy to avoid CORS issues

const fetch = require('node-fetch');

// Indian food nutrition database (fallback data)
const indianFoodNutrition = {
    'biryani': {
        calories: '350-450 kcal',
        protein: '15-20g',
        carbs: '55-65g',
        fats: '12-18g',
        fiber: '3-5g',
        sodium: '800-1000mg',
        ingredients: ['Rice', 'Chicken/Mutton', 'Onions', 'Yogurt', 'Spices', 'Ghee', 'Saffron'],
        healthInsights: 'Rich in protein and carbohydrates. High in sodium - consume in moderation if watching salt intake.'
    },
    'dal': {
        calories: '180-220 kcal',
        protein: '10-12g',
        carbs: '30-35g',
        fats: '4-6g',
        fiber: '8-10g',
        sodium: '400-600mg',
        ingredients: ['Lentils', 'Turmeric', 'Cumin', 'Garlic', 'Tomatoes', 'Ghee'],
        healthInsights: 'Excellent source of plant protein and fiber. Low in fat and very nutritious.'
    },
    'paneer': {
        calories: '280-320 kcal',
        protein: '18-22g',
        carbs: '8-12g',
        fats: '20-24g',
        fiber: '2-3g',
        sodium: '600-800mg',
        ingredients: ['Paneer (Cottage Cheese)', 'Tomatoes', 'Onions', 'Cream', 'Spices'],
        healthInsights: 'High in protein and calcium. Moderate fat content - good for vegetarians.'
    },
    'roti': {
        calories: '120-140 kcal',
        protein: '4-5g',
        carbs: '22-26g',
        fats: '2-3g',
        fiber: '3-4g',
        sodium: '150-200mg',
        ingredients: ['Whole Wheat Flour', 'Water', 'Salt'],
        healthInsights: 'Good source of complex carbohydrates and fiber. Low in fat.'
    },
    'samosa': {
        calories: '250-300 kcal',
        protein: '5-7g',
        carbs: '35-40g',
        fats: '12-16g',
        fiber: '3-4g',
        sodium: '500-700mg',
        ingredients: ['Potatoes', 'Peas', 'All-purpose Flour', 'Oil', 'Spices'],
        healthInsights: 'Deep-fried snack high in calories and fats. Enjoy occasionally as a treat.'
    },
    'dosa': {
        calories: '160-200 kcal',
        protein: '6-8g',
        carbs: '30-35g',
        fats: '3-5g',
        fiber: '2-3g',
        sodium: '400-500mg',
        ingredients: ['Rice', 'Urad Dal', 'Fenugreek Seeds', 'Oil'],
        healthInsights: 'Fermented food with probiotics. Good source of carbohydrates and moderate protein.'
    },
    'curry': {
        calories: '200-280 kcal',
        protein: '12-16g',
        carbs: '15-20g',
        fats: '10-15g',
        fiber: '4-6g',
        sodium: '700-900mg',
        ingredients: ['Vegetables/Meat', 'Onions', 'Tomatoes', 'Coconut Milk/Cream', 'Spices'],
        healthInsights: 'Nutrient-rich with vegetables and protein. Watch portion sizes due to cream content.'
    }
};

exports.handler = async (event, context) => {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            body: ''
        };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const { image } = JSON.parse(event.body);

        if (!image) {
            return {
                statusCode: 400,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ error: 'No image provided' })
            };
        }

        // Get Hugging Face API key from environment variable
        const HF_API_KEY = process.env.HUGGING_FACE_API_KEY;

        if (!HF_API_KEY) {
            console.warn('HUGGING_FACE_API_KEY not set, using fallback data');
            // Return sample data if no API key
            return {
                statusCode: 200,
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    foodName: 'Sample Indian Dish',
                    confidence: 0.85,
                    nutrition: indianFoodNutrition['biryani'],
                    ingredients: indianFoodNutrition['biryani'].ingredients,
                    healthInsights: indianFoodNutrition['biryani'].healthInsights,
                    note: 'Using sample data. Add HUGGING_FACE_API_KEY to environment variables for real analysis.'
                })
            };
        }

        // Call Hugging Face Image Classification API
        // Using food101 model or similar food classification model
        const response = await fetch(
            'https://api-inference.huggingface.co/models/nateraw/food',
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${HF_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    inputs: image
                })
            }
        );

        if (!response.ok) {
            throw new Error(`Hugging Face API error: ${response.statusText}`);
        }

        const predictions = await response.json();
        
        // Get top prediction
        const topPrediction = predictions[0];
        const foodLabel = topPrediction.label.toLowerCase();
        
        // Match to Indian food or find closest match
        let nutritionData = null;
        let matchedFood = null;
        
        // Try to find exact or partial match
        for (const [key, value] of Object.entries(indianFoodNutrition)) {
            if (foodLabel.includes(key) || key.includes(foodLabel.split(' ')[0])) {
                nutritionData = value;
                matchedFood = key;
                break;
            }
        }
        
        // If no match, use generic curry data
        if (!nutritionData) {
            nutritionData = indianFoodNutrition['curry'];
            matchedFood = 'curry';
        }
        
        // Format food name nicely
        const formattedFoodName = topPrediction.label
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                foodName: formattedFoodName,
                confidence: topPrediction.score,
                nutrition: {
                    calories: nutritionData.calories,
                    protein: nutritionData.protein,
                    carbs: nutritionData.carbs,
                    fats: nutritionData.fats,
                    fiber: nutritionData.fiber,
                    sodium: nutritionData.sodium
                },
                ingredients: nutritionData.ingredients,
                healthInsights: nutritionData.healthInsights
            })
        };

    } catch (error) {
        console.error('Error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                error: 'Failed to analyze image',
                details: error.message 
            })
        };
    }
};
