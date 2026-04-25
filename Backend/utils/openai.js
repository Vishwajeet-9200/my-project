import "dotenv/config";
import fetch from "node-fetch";
const getOpenAIResponse = async (message) => {
    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY} `,
            "HTTP-Referer": "http://localhost:8080",
            "X-Title": "My App"
        },
        body: JSON.stringify({
            model:"gpt-4o-mini",
            messages: [{
                role: "user",
                content:message
            }]
        })
    }; 
     try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", options);
      const data = await response.json();
   
      return data.choices[0].message.content;//reply
    }
    catch (error) {
        console.log(error);
       throw new Error("something went wrong");
    }
}

export default getOpenAIResponse;

       