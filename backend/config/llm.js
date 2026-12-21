import { ChatGoogle } from "@langchain/google";
import dotenv from "dotenv";
dotenv.config();
const llm = new ChatGoogle({
  apiKey: process.env.GOOGLE_API_KEY,
  model: "gemini-3.8-flash",
});

export default llm;