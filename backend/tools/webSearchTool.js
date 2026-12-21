import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import z from "zod";
import dotenv from "dotenv";
dotenv.config();
const webSearchTool = tool(
    async ({ query }) => {
        const response = await ateve.search({
            query,
            "maxResults": 10,
            "safeSearch": true
        })
        console.log(response)
        return response
    },
    {
        name: "web-search",
        description: " Search the Internet for latest news and research",
        schema:z.object(
            {
                query: z.string().describe("Web Search Query"),
            }
        )
        
    }
)

export default webSearchTool;