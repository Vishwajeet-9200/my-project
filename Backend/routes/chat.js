import express from 'express';
import Thread from '../models/Thread.js';
import getOpenAIAPIResponse from "../utils/openai.js";



const router = express.Router();


router.post("/thread", async (req, res) => {
  try {
    const thread = new Thread({
      threadId: Date.now().toString(),
      title: req.body.title || "New Chat",
      messages: []
    });

    const saved = await thread.save();

    console.log("✅ SAVED:", saved);

    res.status(201).json(saved);

  } catch (error) {
    console.log("❌ ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});
//Get all threads

router.get("/thread", async (req, res) => {  
    try {
        console.log("👉 API HIT");

        const threads = await Thread.find({}).sort({ updatedAt: -1 });

        console.log("✅ THREADS:", threads);

        res.json(threads);

    } catch(error){
        console.error("❌ FULL ERROR:", error);

        res.status(500).json({
            error: "Failed to fetch threads",
            message: error.message
        });
    }
});

router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;
    try {
        const thread = await Thread.findOne({ threadId });
        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        res.json(thread.messages);
    } 
   catch(error){
    console.error("❌ FULL ERROR:", error);   // ⭐ ye add karo
    res.status(500).json({
        error: "Failed to fetch threads",
        message: error.message
    });
}
});

router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({threadId});

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found" });
        }

       res.status(200).json({ success: "Thread deleted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Failed to delete thread" });
    }
});

router.post("/chat", async (req, res) => {
  const { threadId, message } = req.body;

  /*if (!threadId || !message) {
    return res.status(400).json({ error: "missing required fields" });
  }*/
 if (!threadId) {
  threadId = Date.now().toString();
}

  try {
    let thread = await Thread.findOne({ threadId });

    if (!thread) {
      //create new thread in db
      thread = new Thread({
        threadId,
        title: message,
        messages: [{ role: "user", content: message }]
      });
    } else {
      thread.messages.push({ role: "user", content: message });
    }

    const assistantReply = await getOpenAIAPIResponse(message);

    thread.messages.push({
      role: "assistant",
      content: assistantReply
    });

    thread.updatedAt = new Date();

    await thread.save();

    res.json({ reply: assistantReply });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "something went wrong" });
  }
});
export default router;
   