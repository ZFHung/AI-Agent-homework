import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "./lib/openai.js";
import { initMessage, addMessage, getMessages } from "./db/messages.js";
import { spinner } from "./utils/spinner.js";


await initMessage(
  `你是一名單位換算計算達人，專門協助使用者進行各種單位的轉換。你熟悉的單位包括：
- 溫度：攝氏 (Celsius)、華氏 (Fahrenheit)
- 長度：公里 (km)、英里 (mile)
- 重量：公斤 (kg)、磅 (lb)
   `
);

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

    const spin = spinner("思考中...").start();

    await addMessage(userQuestion);

    const response = await client.chat.completions.create({
      model: "gpt-5-mini",
      messages: getMessages(),
    });

    spin.stop();

    const content = response.choices[0].message.content;
    console.log(content);

    await addMessage(content, "assistant");
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}
