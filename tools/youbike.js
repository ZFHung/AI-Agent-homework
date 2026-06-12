import { z } from "zod";
import { defineTool } from "../utils/func_tools.js";

const YOUBIKE_API =
  "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json";

async function getNearbyYoubike({
  keyword,
  available_amount = 0,
  limit = 5,
}) {
  const res = await fetch(YOUBIKE_API);
  const data = await res.json();

  // 轉為小寫以利比對
  const searchKey = keyword ? keyword.toLowerCase() : "";

  return data
    .filter((s) => s.act === "1") // 1. 只抓取營運中的站點
    .filter((s) => {
      // 2. 如果有給關鍵字，就比對行政區(sarea)或站名(sna)
      if (searchKey) {
        const areaMatch = s.sarea && s.sarea.toLowerCase().includes(searchKey);
        const nameMatch = s.sna && s.sna.toLowerCase().includes(searchKey);
        return areaMatch || nameMatch;
      }
      return true;
    })
    // 3. 檢查可借車輛數是否大於等於要求數量
    .filter((s) => (s.available_rent_bikes ?? 0) >= available_amount)
    // 4. 限制回傳筆數（補回這行就能成功限制數量了）
    .slice(0, limit)
    // 5. 最後將格式轉為: "哪個站點: 幾台"
    .map((s) => {
      const name = s.sna ? s.sna.replace(/^YouBike2\.0_/, "") : "未知站點";
      return `${name}: ${s.available_rent_bikes ?? 0}台`;
    });
}

export const youbikeTool = defineTool({
  name: "get_youbike_status",
  description: "查詢指定區域或站點的 YouBike 可借還車輛數",
  fn: getNearbyYoubike,
  parameters: z.object({
    keyword: z.string().describe("搜尋關鍵字，可以是行政區（如：大安區）或站名（如：捷運公館站）"),
    available_amount: z
      .number()
      .default(0)
      .describe("至少需有多少可借車輛，預設 0"),
    limit: z
      .number()
      .default(5)
      .describe("限制回傳筆數，預設 5"),
  }),
});