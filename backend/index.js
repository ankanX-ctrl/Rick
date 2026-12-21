import express from "express"
import dotenv from "dotenv"
import llm from "./config/llm.js"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import graph from "./graph.js"
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
app.use(express.json())

app.get("/health", (req, res) => {
    return res.json({
        "message": "Server is running fine"
    })
})

// app.post("/chat", async (req, res) => {
//     const { query } = req.body;
//     const aiMsg = await llm.invoke([
//         new SystemMessage("You're a helpful assistant."
//         ),
//         new HumanMessage(query),
//     ]);
//     return res.json(aiMsg.content)
// })
app.post("/chat", async (req, res) => {
    const { query } = req.body;
    const aiMsg = await graph.invoke({ 
        messages: [{ 
            role: "user", 
            content: query 
        }] 
    });
    console.log(aiMsg)
    console.log(aiMsg.messages[aiMsg.messages.length - 1]?.content)
    return res.json({response:aiMsg.messages[aiMsg.messages.length - 1]?.content})
})
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})