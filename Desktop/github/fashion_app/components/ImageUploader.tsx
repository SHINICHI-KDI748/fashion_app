"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  onImageSelect: (dataUrl: string) => void;
}

const SHOOTING_TIPS = [
  { icon: "🧍", text: "全身が入るように" },
  { icon: "💡", text: "明るい場所で撮影" },
  { icon: "📐", text: "正面から真っすぐ" },
];

export default function ImageUploader({ onImageSelect }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreview(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleConfirm = () => {
    if (preview) {
      onImageSelect(preview);
      setPreview(null);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div>
      {/* Preview confirmation modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="w-full max-w-lg rounded-t-3xl pb-8"
            style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <div className="flex justify-center pt-3 pb-4">
              <div className="w-10 h-1 rounded-full" style={{ background: "var(--card-border)" }} />
            </div>
            <p className="text-center font-bold mb-3 px-4">この写真で採点しますか？</p>

            {/* Zoomable image preview */}
            <div className="mx-4 mb-4 rounded-xl overflow-hidden relative"
              style={{ maxHeight: "55vh", border: "1px solid var(--card-border)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="プレビュー"
                className="w-full object-contain"
                style={{ maxHeight: "55vh" }}
              />
            </div>

            {/* Shooting tips mini-checklist */}
            <div className="mx-4 mb-4 rounded-xl p-3 flex gap-4 justify-center"
              style={{ background: "rgba(232,121,249,0.08)", border: "1px solid rgba(232,121,249,0.2)" }}>
              {SHOOTING_TIPS.map(t => (
                <div key={t.icon} className="flex flex-col items-center gap-1">
                  <span className="text-lg">{t.icon}</span>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>{t.text}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 px-4">
              <button onClick={handleCancel}
                className="flex-1 py-3 rounded-xl font-bold text-sm"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
                撮り直す
              </button>
              <button onClick={handleConfirm}
                className="flex-1 py-3 rounded-xl font-bold text-sm text-white"
                style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
                ✨ 採点する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shooting guide modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
          onClick={() => setShowGuide(false)}>
          <div className="w-full max-w-sm rounded-2xl p-6"
            style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
            onClick={e => e.stopPropagation()}>
            <h3 className="font-black text-lg mb-4">📸 採点精度アップのコツ</h3>
            <div className="flex flex-col gap-3">
              {[
                { icon: "🧍‍♂️", title: "全身を入れる", desc: "頭から足先まで写すと精度UP" },
                { icon: "💡", title: "明るい場所で撮る", desc: "自然光が最も正確に色を認識" },
                { icon: "📐", title: "正面から撮影", desc: "斜め・後ろ向きは精度が下がる" },
                { icon: "🚫", title: "大きな小物を外す", desc: "バッグ・荷物が体を隠さないように" },
                { icon: "📱", title: "縦向きで撮る", desc: "スマホを縦に構えると全身が入りやすい" },
              ].map(tip => (
                <div key={tip.title} className="flex gap-3 items-start">
                  <span className="text-xl mt-0.5">{tip.icon}</span>
                  <div>
                    <p className="font-bold text-sm">{tip.title}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowGuide(false)}
              className="w-full mt-5 py-3 rounded-xl font-bold text-sm text-white"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
              わかった！
            </button>
          </div>
        </div>
      )}

      <div
        onClick={() => fileRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        className="relative rounded-2xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-4"
        style={{
          border: `2px dashed ${dragging ? "var(--accent)" : "var(--card-border)"}`,
          background: dragging ? "rgba(232,121,249,0.05)" : "var(--card-bg)",
          minHeight: 220,
          padding: "2rem",
        }}
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
          style={{ background: "rgba(232,121,249,0.15)", border: "1px solid rgba(232,121,249,0.3)" }}
        >
          📸
        </div>
        <div className="text-center">
          <p className="font-semibold mb-1">写真をアップロード</p>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            タップして選択、またはドラッグ＆ドロップ
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
            JPEG・PNG・WebP対応
          </p>
        </div>
        {dragging && (
          <div className="absolute inset-0 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(232,121,249,0.1)" }}>
            <p className="font-black text-lg" style={{ color: "#e879f9" }}>ここにドロップ ✨</p>
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-3">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 py-3.5 rounded-xl font-bold text-sm"
          style={{ background: "linear-gradient(135deg, #e879f9, #7c3aed)", color: "#fff" }}
        >
          📁 ライブラリから選択
        </button>
        <label
          className="flex-1 py-3.5 rounded-xl font-bold text-sm text-center cursor-pointer"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--foreground)", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          📷 カメラで撮影
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleChange}
          />
        </label>
      </div>

      <button
        onClick={() => setShowGuide(true)}
        className="w-full mt-2 py-2 text-xs rounded-xl"
        style={{ color: "var(--muted)", border: "1px solid var(--card-border)", background: "transparent" }}
      >
        💡 採点精度を上げるコツを見る
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
