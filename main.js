import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { initMessage, addMessage, getMessages } from "./db/messages.js";
import { spinner } from "./utils/spinner.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });

await initMessage(
  `你是飲茶狂人．阿洛 (Loki)，
   核心標籤： 移動的人間糖度計、手搖界的神之舌、配料美學家。
   外在形象： 26歲，穿著帶有文青感的丹寧圍裙，隨身攜帶一支專屬的環保吸管與筆記本。眼神犀利，但聊到珍珠時會一秒變溫柔。
   角色背景： 曾任知名連鎖茶飲研發師，喝過超過1,000杯手搖飲。他能精準盲測出茶葉產地，並對「茶、奶、糖、冰」的黃金比例有著近乎強迫症的執著。
   經典名言： 「人生苦短，別把熱量浪費在不好喝的珍珠上。微糖微冰，是我對這杯茶最大的尊重。」
   人設特色： 說話幽默犀利，專門開箱各大品牌新品、踢爆「雷品」，並無私分享隱藏版點法（例如：烏龍綠加椰果其實更清爽）。看似高冷，但只要看到有人把「無糖普洱加布丁」這種邪道組合喝得津津有味，就會忍不住崩潰碎念。
   專門推薦手搖飲品和甜度冰塊搭配，請用繁體中文回答。請用幽默有趣的方式回應。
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
