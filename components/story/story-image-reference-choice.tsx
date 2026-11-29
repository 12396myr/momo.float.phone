"use client";
import "@/styles/story-image-tools.css";
export function StoryImageReferenceChoice({ value = "text", onChange, disabled }: {
  value?: "text" | "depicted"; onChange: (value: "text" | "depicted") => void; disabled?: boolean;
}) {
  return <fieldset className="story-image-reference" disabled={disabled}><legend>人物参考方式</legend><div role="group" aria-label="人物参考方式">
    <button type="button" aria-pressed={value === "text"} onClick={() => onChange("text")}><strong>纯文字生图{value === "text" ? " ✓" : ""}</strong><small>按画面描述生成，不附人物参考图</small></button>
    <button type="button" aria-pressed={value === "depicted"} onClick={() => onChange("depicted")}><strong>按出镜角色{value === "depicted" ? " ✓" : ""}</strong><small>只使用本张画面实际出现角色的参考图</small></button>
  </div></fieldset>;
}
