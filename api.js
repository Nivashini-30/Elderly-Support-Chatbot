const API_BASE_URL = 'http://localhost:3004/api';

async function sendChatMessage(message, history = [], systemPrompt = '') {
    try {
        console.log('Sending chat message:', { 
            message, 
            historyLength: history?.length || 0,
            hasSystemPrompt: !!systemPrompt 
        });

        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ 
                message, 
                history: Array.isArray(history) ? history : [], 
                systemPrompt 
            }),
            signal: AbortSignal.timeout(30000) // 30 second timeout
        });

        console.log('Chat API response status:', response.status);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Chat API error response:', errorData);
            return { 
                error: errorData.error || `Server returned ${response.status}: ${response.statusText}`,
                code: errorData.code || 'API_ERROR',
                isFallback: true
            };
        }

        const data = await response.json();
        console.log('Chat API success response:', data);
        
        if (data.error) {
            return { 
                error: data.error,
                code: data.code || 'API_ERROR',
                isFallback: true
            };
        }
        
        return data;
        
    } catch (error) {
        console.error('Chat API request failed:', error);
        return { 
            error: error.name === 'AbortError' ? 'Request timed out' : 'Failed to connect to server',
            code: error.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
            isFallback: true
        };
    }
}

async function sendEmailNotification(to, subject, html) {
    try {
        const response = await fetch(`${API_BASE_URL}/email`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ to, subject, html })
        });
        return await response.json();
    } catch (error) {
        console.error('Email API Error:', error);
        return { error: 'Failed to send email' };
    }
}

async function getWeather(lat, lon) {
    try {
        // Fetch weather
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const weatherData = await weatherResponse.json();

        // Fetch location name (Reverse Geocoding)
        let locationName = "your location";
        try {
            const geoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            const geoData = await geoResponse.json();
            // Try to get city, town, village, or suburb
            if (geoData && geoData.address) {
                locationName = geoData.address.city ||
                    geoData.address.town ||
                    geoData.address.village ||
                    geoData.address.suburb ||
                    geoData.address.county ||
                    "your location";
            }
        } catch (geoError) {
            console.error("Geocoding Error:", geoError);
        }

        // Map WMO codes to description
        const weatherCodes = {
            0: 'Clear sky',
            1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
            45: 'Fog', 48: 'Depositing rime fog',
            51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
            56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
            61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
            66: 'Light freezing rain', 67: 'Heavy freezing rain',
            71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
            85: 'Slight snow showers', 86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
        };

        const description = weatherCodes[weatherData.current_weather.weathercode] || 'Unknown';

        return {
            main: { temp: weatherData.current_weather.temperature },
            weather: [{ description: description }],
            name: locationName
        };
    } catch (error) {
        console.error("Weather API Error:", error);
        return {
            main: { temp: "--" },
            weather: [{ description: "Unavailable" }],
            name: "Unknown"
        };
    }
}
