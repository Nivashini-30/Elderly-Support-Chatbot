// Global variable to track speech recognition state
let isListening = false;

// Helper function to detect language
function detectLanguage(text) {
    const t = text.toLowerCase();
    if (/[\u0B80-\u0BFF]/.test(t)) return 'ta';
    if (/[\u0900-\u097F]/.test(t)) return 'hi';
    if (/[\u0C00-\u0C7F]/.test(t)) return 'te';
    return 'en';
}

// Helper function to format bot response
function formatBotResponse(text, lang) {
    if (!text) return '';

    // Ensure response is in the correct language
    const langDetected = detectLanguage(text);
    if (langDetected !== lang) {
        const fallbacks = {
            'ta': 'தயவு செய்து மீண்டும் முயற்சிக்கவும்.',
            'hi': 'कृपया पुनः प्रयास करें।',
            'te': 'దయచేసి మళ్లీ ప్రయత్నించండి.',
            'en': 'Please try again.'
        };
        return fallbacks[lang] || fallbacks['en'];
    }

    // Format response into bullet points if not already
    if (!text.startsWith('-') && !text.startsWith('•')) {
        const points = text.split(/[\n.]+/).filter(Boolean);
        return points.slice(0, 6).map(p => `- ${p.trim()}`).join('\n');
    }
    return text;
}

document.addEventListener('DOMContentLoaded', () => {
    const chatHistory = document.getElementById('chat-history');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const micBtn = document.getElementById('mic-btn');
    const voiceToggle = document.getElementById('voice-toggle');
    const clearBtn = document.getElementById('clear-btn');

    let conversationHistory = [];
    let isVoiceEnabled = false; // Default to false

    // Function to update quick action buttons with current language
    function updateQuickActionButtons() {
        // Get current language
        const lang = localStorage.getItem('elderBuddyLang') || 'en';
        const t = window.translations[lang] || window.translations.en;

        // Update all buttons with data-translate attribute
        document.querySelectorAll('button[data-translate]').forEach(button => {
            const key = button.getAttribute('data-translate');
            if (t && t[key]) {
                button.textContent = t[key];
            }
        });
    }

    // Listen for language changes
    window.addEventListener('languageChanged', updateQuickActionButtons);

    // Initial update of buttons
    updateQuickActionButtons();

    // Speech Recognition Setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            chatInput.value = transcript;
            sendMessage();
        };

        recognition.onend = () => {
            isListening = false;
            micBtn.style.backgroundColor = '';
            console.log('Speech recognition ended');
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            isListening = false;
            micBtn.style.backgroundColor = '';
            
            // Show user-friendly error messages
            if (event.error === 'not-allowed') {
                addMessageToUI('Please allow microphone access in your browser settings to use voice input.', 'bot');
            } else if (event.error === 'audio-capture') {
                addMessageToUI('No microphone was found. Please ensure a microphone is connected.', 'bot');
            } else if (event.error === 'language-not-supported') {
                addMessageToUI('The selected language is not supported for voice input.', 'bot');
            } else {
                addMessageToUI('Sorry, there was an error with voice input. Please try again.', 'bot');
            }
        };
    } else {
        micBtn.style.display = 'none';
        console.log('Speech Recognition not supported');
    }

    // Microphone button click handler
    micBtn.addEventListener('click', () => {
        if (!recognition) {
            console.error('Speech recognition not supported in this browser');
            return;
        }

        try {
            if (isListening) {
                // Stop listening
                recognition.stop();
                isListening = false;
                micBtn.style.backgroundColor = ''; // Reset button color
            } else {
                // Set language based on current selection
                const langMap = {
                    'en': 'en-US',
                    'ta': 'ta-IN',
                    'te': 'te-IN',
                    'hi': 'hi-IN'
                };
                const lang = localStorage.getItem('elderBuddyLang') || 'en';
                recognition.lang = langMap[lang];
                
                // Clear previous results
                chatInput.value = '';
                
                // Start recognition
                recognition.start();
                isListening = true;
                micBtn.style.backgroundColor = '#ffcccb'; // Visual indicator
                
                // Auto-stop after 10 seconds if still listening
                setTimeout(() => {
                    if (isListening) {
                        recognition.stop();
                    }
                }, 10000);
            }
        } catch (error) {
            console.error('Speech recognition error:', error);
            isListening = false;
            micBtn.style.backgroundColor = '';
            addMessageToUI('Sorry, there was an error with voice input. Please try again.', 'bot');
        }
    });

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Function to get localized messages
    function getLocalizedMessage(key, lang = 'en') {
        const messages = {
            'response_error': {
                'en': "I'm having trouble understanding. Could you please rephrase?",
                'ta': 'தயவு செய்து மீண்டும் சொல்ல முயற்சிக்கவும்.',
                'hi': 'कृपया पुनः प्रयास करें।',
                'te': 'దయచేసి మళ్లీ ప్రయత్నించండి.'
            },
            'connection_error': {
                'en': 'Having trouble connecting. Please check your internet and try again.',
                'ta': 'இணைப்பில் சிக்கல் உள்ளது. மீண்டும் முயற்சிக்கவும்.',
                'hi': 'कनेक्शन में समस्या है। कृपया पुनः प्रयास करें।',
                'te': 'కనెక్షన్ సమస్య. దయచేసి మళ్లీ ప్రయత్నించండి.'
            },
            'server_error': {
                'en': 'Temporary server issue. Please try again in a moment.',
                'ta': 'தற்காலிக சேவையக சிக்கல். சிறிது நேரம் கழித்து முயற்சிக்கவும்.',
                'hi': 'अस्थायी सर्वर समस्या। कृपया कुछ समय बाद पुनः प्रयास करें।',
                'te': 'తాత్కాలిక సర్వర్ సమస్య. కొంత సేపటి తర్వాత మళ్లీ ప్రయత్నించండి.'
            },
            'quota_exceeded': {
                'en': 'I\'m currently experiencing high demand. Please try again later.',
                'ta': 'தற்போது அதிக கோரிக்கை உள்ளது. பின்னர் முயற்சிக்கவும்.',
                'hi': 'वर्तमान में उच्च मांग है। कृपया बाद में पुनः प्रयास करें।',
                'te': 'ప్రస్తుతం అధిక డిమాండ్ ఉంది. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.'
            }
        };
        return messages[key]?.[lang] || messages[key]?.['en'] || key;
    }

    async function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message to UI
        addMessageToUI(text, 'user');
        chatInput.value = '';
        chatInput.focus();

        // Check for emergency keywords
        if (checkEmergencyKeywords(text)) {
            await triggerEmergencyProtocol(text);
            return; // Don't proceed with normal chat if it's an emergency
        }

        // Get current language
        const currentLang = localStorage.getItem('elderBuddyLang') || 'en';
        const langNames = { 'en': 'English', 'ta': 'Tamil', 'te': 'Telugu', 'hi': 'Hindi' };

        // System prompt with language-specific instructions
        const systemPrompt = `You are "Elder Buddy", an elderly-support chatbot. Follow these rules:
1. Respond ONLY in ${langNames[currentLang]}.
2. Never mix languages or add English.
3. Use 5-6 bullet points.
4. No formatting, emojis, or paragraphs.
5. Keep responses simple and clear.
6. Never mention technical issues.`;

        // Show loading state
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'chat-message bot-message loading';
        loadingDiv.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
        chatHistory.appendChild(loadingDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;

        try {
            console.log('Sending message to API:', text);
            const response = await sendChatMessage(text, conversationHistory, systemPrompt);
            console.log('Received response from API:', response);

            // Remove loading indicator
            if (loadingDiv && loadingDiv.parentNode) {
                chatHistory.removeChild(loadingDiv);
            }

            // Handle successful response with reply
            if (response && response.reply) {
                const formattedReply = formatBotResponse(response.reply, currentLang);
                addMessageToUI(formattedReply, 'bot');
                
                // Update conversation history
                conversationHistory.push(
                    { role: 'user', text: text },
                    { role: 'model', text: response.reply, lang: currentLang }
                );

                // Keep conversation history manageable (last 10 exchanges)
                if (conversationHistory.length > 20) {
                    conversationHistory = conversationHistory.slice(-20);
                }

                // Speak the response if voice is enabled
                if (isVoiceEnabled) {
                    speakText(formattedReply, currentLang);
                }
                
                // Store last bot message for possible repeat
                lastBotMessage = formattedReply;
                lastBotMessageLang = currentLang;
            } 
            // Handle error response
            else if (response && response.error) {
                console.error('API returned error:', response.error);
                
                // Handle specific error cases
                let errorMessage;
                if (response.code === 'QUOTA_EXCEEDED') {
                    errorMessage = getLocalizedMessage('quota_exceeded', currentLang);
                } else if (response.code === 'NETWORK_ERROR' || response.code === 'TIMEOUT') {
                    errorMessage = getLocalizedMessage('connection_error', currentLang);
                } else {
                    errorMessage = getLocalizedMessage('response_error', currentLang);
                }
                
                addMessageToUI(errorMessage, 'bot');
                
                if (isVoiceEnabled) {
                    speakText(errorMessage, currentLang);
                }
            } 
            // Handle unexpected response format
            else {
                console.error('Unexpected API response format:', response);
                const errorMessage = getLocalizedMessage('response_error', currentLang);
                addMessageToUI(errorMessage, 'bot');
                
                if (isVoiceEnabled) {
                    speakText(errorMessage, currentLang);
                }
            }
        } catch (error) {
            console.error('Error in sendMessage:', error);
            
            // Remove loading indicator if it still exists
            if (loadingDiv && loadingDiv.parentNode) {
                chatHistory.removeChild(loadingDiv);
            }

            // Get current language
            const currentLang = localStorage.getItem('elderBuddyLang') || 'en';
            
            // Show appropriate error message based on error type
            let errorMessage;
            if (error.name === 'AbortError') {
                errorMessage = getLocalizedMessage('connection_error', currentLang);
            } else if (error.message && error.message.includes('network')) {
                errorMessage = getLocalizedMessage('connection_error', currentLang);
            } else {
                errorMessage = getLocalizedMessage('server_error', currentLang);
            }
            
            // Show error message
            addMessageToUI(errorMessage, 'bot');
            
            // Speak the error message if voice is enabled
            if (isVoiceEnabled) {
                speakText(errorMessage, currentLang);
            }
        }
    }

    function checkEmergencyKeywords(text) {
        const keywords = ['help', 'emergency', 'fall', 'pain', 'accident', 'hurt', 'danger'];
        const lowerText = text.toLowerCase();
        return keywords.some(keyword => lowerText.includes(keyword));
    }

    async function triggerEmergencyProtocol(userMessage) {
        const contacts = JSON.parse(localStorage.getItem('elderBuddyContacts')) || [];
        const emails = contacts.map(c => c.email).filter(e => e);

        if (emails.length === 0) {
            addMessageToUI("I detected an emergency, but no emergency contacts are saved. Please call 108 or your local emergency number immediately.", 'bot');
            speakText("I detected an emergency, but no emergency contacts are saved. Please call 108 or your local emergency number immediately.", 'en');
            return;
        }

        addMessageToUI("Emergency detected. Sending alerts to your emergency contacts...", 'bot');
        speakText("Emergency detected. Sending alerts to your emergency contacts...", 'en');

        const subject = `URGENT: Elder Buddy Emergency Alert`;
        const html = `
            <h1>Emergency Alert</h1>
            <p>The user has reported an emergency or distress.</p>
            <p><strong>Message:</strong> "${userMessage}"</p>
            <p>Please contact them immediately.</p>
            <p>This is an automated message from Elder Buddy.</p>
        `;

        for (const email of emails) {
            console.log(`Sending emergency email to ${email}...`);
            await sendEmailNotification(email, subject, html);
        }

        addMessageToUI("Alerts sent to your emergency contacts.", 'bot');
    }

    async function sendEmailNotification(to, subject, html) {
        try {
            const response = await fetch('/api/email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ to, subject, html })
            });

            const result = await response.json();

            if (!response.ok) {
                console.error('Failed to send email:', result.error || 'Unknown error');
                return false;
            }

            console.log('Email sent successfully to', to);
            return true;
        } catch (error) {
            console.error('Error sending email:', error);
            return false;
        }
    }

    function addMessageToUI(text, sender) {
        const div = document.createElement('div');
        div.className = `chat-message ${sender}-message`;

        // Remove markdown formatting (like **) from the text
        const cleanText = text.replace(/\*\*(.*?)\*\*/g, '$1');
        div.textContent = cleanText;

        chatHistory.appendChild(div);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    // Clear chat functionality
    clearBtn.addEventListener('click', () => {
        // Clear the chat history
        chatHistory.innerHTML = '';
        
        // Clear the conversation history
        conversationHistory = [];
        
        // Add a welcome message back
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'chat-message bot-message';
        welcomeDiv.textContent = 'Hello! I am your Elder Buddy. How can I help you today?';
        chatHistory.appendChild(welcomeDiv);
        
        // Scroll to the bottom
        chatHistory.scrollTop = chatHistory.scrollHeight;
    });

    // Voice toggle functionality
    voiceToggle.addEventListener('click', () => {
        const wasVoiceEnabled = isVoiceEnabled;
        isVoiceEnabled = !isVoiceEnabled;
        voiceToggle.textContent = isVoiceEnabled ? '🔊' : '🔇';
        voiceToggle.title = isVoiceEnabled ? 'Mute Voice' : 'Unmute Voice';

        if (window.speechSynthesis) {
            // If turning off, stop any ongoing speech
            if (!isVoiceEnabled) {
                window.speechSynthesis.cancel();
            }
            // If turning on and there's a last message, speak it
            else if (isVoiceEnabled && !wasVoiceEnabled && lastBotMessage) {
                speakText(lastBotMessage, lastBotMessageLang);
            }
        }
    });

    function speakText(text, lang) {
        if (!window.speechSynthesis || !isVoiceEnabled) return;

        // Cancel any current speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Try to find appropriate voice
        const voices = window.speechSynthesis.getVoices();
        // Simple matching logic - can be improved
        const voice = voices.find(v => v.lang.startsWith(lang));
        if (voice) utterance.voice = voice;

        utterance.rate = 0.9; // Slightly slower for elderly
        window.speechSynthesis.speak(utterance);
    }

    // Quick Actions
    window.handleQuickAction = async function (action) {
        const currentLang = localStorage.getItem('elderBuddyLang') || 'en';
        let message = "";
        let prompt = "";

        // Get translations based on current language
        const t = window.translations[currentLang] || window.translations.en;
        const today = new Date().toISOString().split('T')[0];

        // Helper function to filter and format tasks
        const getFormattedTasks = (tasks, type) => {
            return tasks
                .filter(task => task.checklistType === type && 
                              (task.date === today || task.repeat !== 'None'))
                .map(task => `- ${task.desc}${task.time ? ` at ${task.time}` : ''}`)
                .join('\n');
        };

        switch (action) {
            case 'morning':
                const morningTasks = JSON.parse(localStorage.getItem('elderBuddyChecklist') || '[]');
                const morningTaskList = getFormattedTasks(morningTasks, 'morning');

                if (morningTaskList) {
                    if (currentLang === 'ta') {
                        message = `🌅 உங்கள் காலை நேர பணிகள்:\n${morningTaskList}`;
                    } else if (currentLang === 'hi') {
                        message = `🌅 आपके सुबह के कार्य:\n${morningTaskList}`;
                    } else if (currentLang === 'te') {
                        message = `🌅 మీ ఉదయం పనులు:\n${morningTaskList}`;
                    } else {
                        message = `🌅 Your morning tasks:\n${morningTaskList}`;
                    }
                } else {
                    message = t.no_tasks || "You have no morning tasks saved for today.";
                }
                addMessageToUI(message, 'bot');
                speakText(message, currentLang);
                return;

            case 'night':
                const nightTasks = JSON.parse(localStorage.getItem('elderBuddyChecklist') || '[]');
                const nightTaskList = getFormattedTasks(nightTasks, 'night');

                if (nightTaskList) {
                    if (currentLang === 'ta') {
                        message = `🌙 உங்கள் இரவு நேர பணிகள்:\n${nightTaskList}`;
                    } else if (currentLang === 'hi') {
                        message = `🌙 आपके रात के कार्य:\n${nightTaskList}`;
                    } else if (currentLang === 'te') {
                        message = `🌙 మీ రాత్రి పనులు:\n${nightTaskList}`;
                    } else {
                        message = `🌙 Your evening tasks:\n${nightTaskList}`;
                    }
                } else {
                    message = t.no_tasks || "You have no tasks saved.";
                }
                addMessageToUI(message, 'bot');
                speakText(message, currentLang);
                return;

            case 'reminders':
                const reminders = JSON.parse(localStorage.getItem('elderBuddyReminders')) || [];
                const rList = reminders.map(r => `${r.desc} ${t.at || 'at'} ${r.time}`).join(". ");

                if (rList) {
                    if (currentLang === 'ta') {
                        message = `உங்கள் நினைவூட்டல்கள்: ${rList}`;
                    } else if (currentLang === 'hi') {
                        message = `आपकी याददाश्त: ${rList}`;
                    } else if (currentLang === 'te') {
                        message = `మీ గుర్తుచేసుకోవలసినవి: ${rList}`;
                    } else {
                        message = `Your reminders: ${rList}`;
                    }
                } else {
                    message = t.no_reminders || "You have no reminders set.";
                }
                addMessageToUI(message, 'bot');
                speakText(message, currentLang);
                return;

            case 'joke':
                // Set the language-appropriate prompt
                if (currentLang === 'ta') {
                    prompt = "ஒரு வேடிக்கையான மற்றும் எளிய நகைச்சுவையை சொல்லுங்கள்.";
                } else if (currentLang === 'hi') {
                    prompt = "एक मजेदार और सरल चुटकुला सुनाइए।";
                } else if (currentLang === 'te') {
                    prompt = "ఒక ఫన్నీ మరియు సాధారణ జోక్ చెప్పండి.";
                } else {
                    prompt = "Tell me a funny and simple joke for an elderly person.";
                }
                chatInput.value = prompt;
                sendMessage();
                break;

            case 'weather':
                // Get location then call API
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(async (position) => {
                        const { latitude, longitude } = position.coords;
                        try {
                            const weather = await getWeather(latitude, longitude);
                            if (currentLang === 'ta') {
                                message = `${weather.name} இல் வானிலை ${weather.weather[0].description} மற்றும் வெப்பநிலை ${weather.main.temp}°C.`;
                            } else if (currentLang === 'hi') {
                                message = `${weather.name} में मौसम ${weather.weather[0].description} और तापमान ${weather.main.temp}°C है।`;
                            } else if (currentLang === 'te') {
                                message = `${weather.name} లో వాతావరణం ${weather.weather[0].description} మరియు ఉష్ణోగ్రత ${weather.main.temp}°C.`;
                            } else {
                                message = `The weather in ${weather.name} is ${weather.weather[0].description} with a temperature of ${weather.main.temp}°C.`;
                            }
                            addMessageToUI(message, 'bot');
                            speakText(message, currentLang);
                        } catch (error) {
                            const errorMsg = t.weather_error || "Unable to fetch weather information.";
                            addMessageToUI(errorMsg, 'bot');
                            speakText(errorMsg, currentLang);
                        }
                    }, () => {
                        const locationError = t.location_error || "I couldn't get your location. Please check your settings.";
                        addMessageToUI(locationError, 'bot');
                        speakText(locationError, currentLang);
                    });
                } else {
                    const geoError = t.geo_not_supported || "Geolocation is not supported by this browser.";
                    addMessageToUI(geoError, 'bot');
                    speakText(geoError, currentLang);
                }
                break;
        }
    };

    // Load voices
    window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
    };
});
