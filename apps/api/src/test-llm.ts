import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config(); // Fallback to process.env if needed, but the key is hardcoded below

const openai = new OpenAI({
  apiKey: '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',
  baseURL: 'https://integrate.api.nvidia.com/v1',
});

async function main() {
  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-ai/deepseek-v4-flash",
      messages: [{"role":"user","content":"Hello, how are you?"}],
      temperature: 1,
      top_p: 0.95,
      max_tokens: 16384,
      // Pass as extra_body so the OpenAI SDK forwards it to NVIDIA without stripping it
      extra_body: {
        chat_template_kwargs: {"thinking":true,"reasoning_effort":"high"}
      },
      stream: false
    });
     
    // @ts-ignore
    const reasoning = completion.choices[0]?.message?.reasoning || completion.choices[0]?.message?.reasoning_content;
    if (reasoning) {
      console.log("--- REASONING ---");
      process.stdout.write(reasoning + "\n");
      console.log("-----------------");
    }
    
    console.log("--- RESPONSE ---");
    process.stdout.write(completion.choices[0]?.message?.content || '');
    console.log("\n----------------");
    
  } catch (err: any) {
    console.error("API Call Failed:");
    console.error(err.message);
  }
}

main();
