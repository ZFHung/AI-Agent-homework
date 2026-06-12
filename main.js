import { client, DEFAULT_MODEL } from "./lib/openai.js";
import { input } from "@inquirer/prompts";
import { spinner } from "./utils/spinner.js";
import { toOpenAITool } from "./utils/func_tools.js";
import * as allTools from "./tools/index.js";

const toolList = Object.values(allTools);
const tools = toolList.map(toOpenAITool);
const AVAILABLE_TOOLS = Object.fromEntries(toolList.map((t) => [t.name, t.fn]));

const messages = [];


try {
    while (true) {

      const userQuestion = (
          await input({ message: "請輸入你的問題：" })
        ).trim();

        if (userQuestion === "") continue;
        if (userQuestion.toLowerCase() === "exit") {
          console.log("再會~");
          break;
        }

      messages.push({ role: "user", content: userQuestion });

      const spin = spinner("思考中...").start();

      const response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        tools,
        tool_choice: "auto",
      });

      
      spin.stop();
      const message = response.choices[0].message;
      messages.push(message);

      if (!message.tool_calls || message.tool_calls.length === 0) {
        console.log(message.content);
        break;
      }

      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`\n[呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

        const fn = AVAILABLE_TOOLS[fnName];
        const result = await fn(args);

        console.log(`[tool 回傳] ${(result)}\n`);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }
    }
  } catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}