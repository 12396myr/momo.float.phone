"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, X, Download } from "lucide-react";
import { ShownImage } from "@/components/ui/shown-image";
import { collectStoryImageProducts, IMAGE_PRODUCTS_CHANGED, loadImageProducts, type ImageProduct } from "@/lib/generated-image-products";
import { loadMediaBlob } from "@/lib/media-cache-storage";
import { downloadFile } from "@/lib/download-utils";
import "@/styles/story-image-tools.css";

function ProductImage({product}:{product:ImageProduct}) {
  const element=useRef<HTMLDivElement>(null),[near,setNear]=useState(typeof IntersectionObserver==="undefined");
  useEffect(()=>{if(!element.current||near||typeof IntersectionObserver==="undefined")return;const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setNear(true);observer.disconnect();}},{rootMargin:"200px"});observer.observe(element.current);return()=>observer.disconnect();},[near]);
  return <div className="story-product-thumbnail" ref={element}>{near?<ShownImage mediaRef={product.mediaRef} alt={product.title}/>:<span>图片预览</span>}</div>;
}

export function StoryProducts({ ownerKey, onBack }: { ownerKey: string; onBack: () => void }) {
  const [products, setProducts] = useState<ImageProduct[]>([]), [preview, setPreview] = useState<ImageProduct>();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true);
  const [limit,setLimit]=useState(24);
  useEffect(() => {
    let alive = true;
    setLimit(24);
    const reload = () => { if (alive) setProducts(loadImageProducts().filter(item => item.source === "story" && item.ownerKey === ownerKey).sort((a,b) => b.createdAt.localeCompare(a.createdAt))); };
    reload();
    void collectStoryImageProducts().then(reload).catch(() => { if (alive) setError("历史图片归集失败，请返回后重试。"); }).finally(() => { if (alive) setLoading(false); });
    window.addEventListener(IMAGE_PRODUCTS_CHANGED, reload);
    return () => { alive = false; window.removeEventListener(IMAGE_PRODUCTS_CHANGED, reload); };
  }, [ownerKey]);
  async function save(product: ImageProduct) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const media = await loadMediaBlob(product.mediaRef);
      if (!media?.blob.size) throw new Error("原图暂时无法读取，可以导入图片专项备份后重试。");
      const ext = media.mimeType === "image/jpeg" ? "jpg" : media.mimeType.split("/")[1]?.split(";")[0] || "png";
      await downloadFile(media.blob, `${product.title.replace(/[\\/:*?"<>|]/g,"_")}.${ext}`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "保存失败，请重试。"); }
    finally { setBusy(false); }
  }
  return <section className="story-settings-page story-products">
    <header className="story-settings-header"><button type="button" aria-label="返回剧情设置" onClick={onBack}><ChevronLeft size={20}/></button><strong>生图成品</strong><span/></header>
    <main className="story-settings-scroll" inert={!!preview}>
      <p className="story-settings-note">当前角色或多人组 · 全部已保存成品与历史版本 · 共 {products.length} 张</p>
      <div className="story-products-grid">{products.slice(0,limit).map(product => <article key={product.id}>
        <button type="button" className="story-product-open" aria-label={`查看${product.title}原图`} onClick={() => { setError(""); setPreview(product); }}><ProductImage product={product}/><strong>{product.title}</strong><small>{new Date(product.createdAt).toLocaleString("zh-CN")}</small></button>
        <button type="button" disabled={busy} onClick={() => void save(product)}><Download size={14}/>保存原图</button>
      </article>)}</div>
      {products.length>limit&&<button type="button" className="story-settings-primary" onClick={()=>setLimit(value=>value+24)}>加载更多成品</button>}
      {!products.length && <p className="story-settings-note">{loading ? "正在归集已保存的图片…" : "生成成功的剧情图片会保存在这里。"}</p>}
      {!preview && error && <p role="alert">{error}</p>}
    </main>
    {preview && <div className="story-dialog-backdrop" onClick={() => { if (!busy) setPreview(undefined); }}><section className="story-dialog story-product-dialog" role="dialog" aria-modal="true" aria-label="剧情成品原图" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === "Escape" && !busy) setPreview(undefined); }}>
      <header><strong>{preview.title}</strong><button type="button" aria-label="关闭原图" disabled={busy} autoFocus onClick={() => setPreview(undefined)}><X size={18}/></button></header>
      <ShownImage mediaRef={preview.mediaRef} alt={preview.title}/><p>{preview.description}</p>
      {error && <p role="alert">{error}</p>}<button type="button" className="story-settings-primary" disabled={busy} onClick={() => void save(preview)}>{busy ? "保存中…" : "保存原图"}</button>
    </section></div>}
  </section>;
}
