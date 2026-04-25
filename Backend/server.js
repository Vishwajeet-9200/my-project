
import express from 'express';
import "dotenv/config";
import cors from 'cors';
import mongoose from 'mongoose';
import chatRoutes from './routes/chat.js';

const app = express();
const PORT = process.env.PORT || 8080;

// Middlewares
app.use(express.json());
app.use(cors());

// Routes
app.use("/api", chatRoutes);

// DB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to Database!");
    } catch (error) {
        console.error("Failed to connect to DB:", error);
        process.exit(1); // stop server if DB fails
    }
};

// Test Route (OpenRouter API)
app.post("/test", async (req, res) => {
    try {
        if (!req.body.message) {
            return res.status(400).json({ error: "Message is required" });
        }

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "HTTP-Referer": "http://localhost:8080",
                "X-Title": "My App"
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "user",
                        content: req.body.message
                    }
                ]
            })
        });

        const data = await response.json();

        const reply = data?.choices?.[0]?.message?.content;

        if (!reply) {
            return res.status(500).json({ error: "Invalid response from API", data });
        }

        res.json({ reply });

    } catch (error) {
        console.error("Error in /test route:", error);
        res.status(500).json({ error: "Something went wrong" });
    }
});

// Start Server
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();



