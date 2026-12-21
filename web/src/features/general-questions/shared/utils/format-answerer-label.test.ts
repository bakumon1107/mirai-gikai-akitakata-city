import { describe, expect, it } from "vitest";
import { formatAnswererLabel } from "./format-answerer-label";

describe("formatAnswererLabel", () => {
  it("役職と氏名の両方があれば並べる", () => {
    expect(
      formatAnswererLabel(
        { answerer_role: "総務部長", answerer_name: "山田太郎" },
        "市長"
      )
    ).toBe("総務部長 山田太郎");
  });

  it("片方だけならその値を返す", () => {
    expect(
      formatAnswererLabel({ answerer_role: "市長", answerer_name: "" }, "市長")
    ).toBe("市長");
    expect(
      formatAnswererLabel(
        { answerer_role: null, answerer_name: "山田" },
        "市長"
      )
    ).toBe("山田");
  });

  it("どちらも空なら首長・執行部とする", () => {
    expect(
      formatAnswererLabel({ answerer_role: " ", answerer_name: null }, "町長")
    ).toBe("町長・執行部");
    expect(formatAnswererLabel({}, "市長")).toBe("市長・執行部");
  });
});
