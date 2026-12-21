import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import z from "zod";
import dotenv from "dotenv";
dotenv.config();
const fetchTool = tool(
    async ({url}) => {
        const response = await ateve.fetch({
            url
        })
        console.log(response)
        return response
    },
    {
        name: "fetch_url",
        description: " Fetch an extract content from a specific URL To retrieve detailed information of web pages, Articles and documentation",
        schema:z.object(
            {
                url: z.string().describe("The URL to fetch"),
            }
        )
        
    }
)

export default fetchTool;