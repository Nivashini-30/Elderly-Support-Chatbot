const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function testChat() {
    try {
        console.log("Sending request to chat API...");
        const response = await fetch('http://localhost:3004/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: "How to stay healthy?",
                history: [],
                systemPrompt: "Answer in 5 bullet points."
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("Response:", JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}

testChat();
