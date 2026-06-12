import { z } from "zod";
import { defineTool } from "../utils/func_tools.js";

async function convertUnit({ value, from_unit, to_unit }) {
    const from = from_unit.toLowerCase();
  const to = to_unit.toLowerCase();

  // 如果單位相同，直接返回原數值
  if (from === to) return value;

  // 定義轉換邏輯
  switch (`${from}->${to}`) {

        case "celsius->fahrenheit":
        return (value * 9) / 5 + 32;
        case "fahrenheit->celsius":
        return ((value - 32) * 5) / 9;

        case "km->mile":
        return value * 0.621371;
        case "mile->km":
        return value / 0.621371;

        case "kg->lb":
        return value * 2.20462;
        case "lb->kg":
        return value / 2.20462;

        // === 錯誤處理 ===
        default:
        throw new Error(`不支援從 ${from_unit} 轉換至 ${to_unit} 的單位組合。`);
    }
}

export const CaculateTool = defineTool({
  name: "Convert_unit",
  description: "進行單位換算",
  fn: convertUnit,
  parameters: z.object({
    value: z.number().int().describe("數字"),
    from_unit: z.enum(["Celsius", "Fahrenheit", "km", "mile", "kg", "lb"]).describe("原始單位"),
    to_unit: z.enum(["Celsius", "Fahrenheit", "km", "mile", "kg", "lb"]).describe("目標單位"),
  }),
});

