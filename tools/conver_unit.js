

export const CaculateTool = {
  type: "function",
  function: {
    name: "Convert_unit",
    description: "進行單位換算",
    parameters: {
      type: "object",
      properties: {
        value: {
          type: "int",
          description: "數字",
        },
        from_unit: {
          type: "string",
          description: "原始單位包含（攝氏Celsius、華氏Fahrenheit、公里km、英里mile、公斤kg、磅lb）",
        },
        to_unit: {
          type: "string",
          description: "目標單位包含（攝氏Celsius、華氏Fahrenheit、公里km、英里mile、公斤kg、磅lb）",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
};

export async function convertUnit({ value, from_unit, to_unit }) {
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

