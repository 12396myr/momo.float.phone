"use client";
import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { kvGet, kvUpdatePersisted, registerKvMigration } from "@/lib/kv-db";
import "@/styles/update-welcome.css";

export const UPDATE_WELCOME_KEY = "momo_update_welcome_2026_11_29_v1";
registerKvMigration(UPDATE_WELCOME_KEY);
export function UpdateWelcomeAnnouncement({ onDone }: { onDone:(done:boolean)=>void }) {
  const [open,setOpen]=useState(false),[remaining,setRemaining]=useState(10),[error,setError]=useState(""),[saving,setSaving]=useState(false);
  const lock=useRef(false);
  useEffect(()=>{
    if(kvGet(UPDATE_WELCOME_KEY)==="acknowledged"){onDone(true);return;}
    setOpen(true);let elapsed=0,last=Date.now();
    const reset=()=>{last=Date.now();};
    const timer=window.setInterval(()=>{const now=Date.now();if(document.visibilityState!=="hidden")elapsed+=now-last;last=now;setRemaining(Math.max(0,Math.ceil((10000-elapsed)/1000)));if(elapsed>=10000)window.clearInterval(timer);},250);
    document.addEventListener("visibilitychange",reset);
    return()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",reset);};
  },[onDone]);
  async function acknowledge(){
    if(remaining||lock.current)return;lock.current=true;setSaving(true);setError("");
    try{await kvUpdatePersisted(UPDATE_WELCOME_KEY,()=>"acknowledged");setOpen(false);onDone(true);}
    catch{setError("确认状态保存失败，请重试。");}finally{lock.current=false;setSaving(false);}
  }
  if(!open)return null;
  return <div className="modal-overlay update-welcome-overlay" data-ui="modal"><section className="modal-dialog update-welcome" role="dialog" aria-modal="true" aria-labelledby="update-welcome-title" aria-describedby="update-welcome-intro">
    <header><Sparkles size={22} aria-hidden="true"/><h2 id="update-welcome-title">欢迎你更新到这里！</h2><p id="update-welcome-intro">停留 10 秒，了解这次的主要更新。<br/>从线上聊天到线下见面，更多相处方式邀你探索～</p></header>
    <div className="update-welcome-body">
      <section><h3>全新线下功能 · 面对面与世界地图</h3><p>从聊天里的「想见你」，到真正走进同一个场景。</p><p>和一位角色单独见面，或邀请几位角色一起参与。台词、立绘与语音随剧情切换，还能生成属于这次见面的 CG。</p>
        <h4>打开地图，一起去更多地方</h4><p>公寓、游乐园、商场、海边……选择目的地，单独出行或邀请几位角色结伴同行。也可以刷新生活角色的最新动向，去找他，或选择悄悄到访。抵达后自然衔接面对面互动，区分与你同行的人和原本就在这里的人。</p>
        <h4>把世界布置成你喜欢的样子</h4><p>使用内置地图模板，或上传、生成自己的地图；大地点还可以拥有内部地图。编辑地点名称、介绍与位置，绑定场景背景、角色立绘和地点氛围音。</p>
        <h4>让每段相处都有自己的记录</h4><p>单人角色和不同多人组分别保存参数、素材与音色，支持设置预设。见面记录可以继续、改名、合并，删除时选择是否保留角色记忆；出行记录也能连同相关来源记忆一起清理。</p><p>独立见面可以选择仅在开场参考角色最近记忆，本次独立过程不自动写回角色记忆。</p>
      </section>
      <section><h3>把手机交给他 · 反查岗</h3><p>这次，换他来看看你的手机。</p><p>开启对应设置后，在聊天中问一句「要不要看看我的手机？」，角色会按人设接受或拒绝，接受后自动进入查岗过程。</p><p>也可以提前授权，让他主动提出或自主偷偷查岗。设置授权起止时间，例如几小时、一天或三天，选择固定或随机时间、最短间隔，以及每个角色滚动七天的次数上限。</p><p>聊天、购物、浏览器、阅读、收藏等分别设置权限。他根据实际看到的内容作出反应，并在允许范围内互动。偷偷查岗不打断当前页面，结束后留下记录卡，点击即可回放。</p><p className="update-welcome-tip">入口：查手机 → 我的手机 → 设置 → 触发与自主查岗。也可在角色聊天设置中单独配置。需提前开启，网页关闭后不能保证继续执行。</p></section>
      <section><h3>还有这些内容，等你探索</h3><ul>
        <li><strong>一起听与聊天美化：</strong>共同听歌、分享歌词，体验整合后的聊天外观与交互。</li>
        <li><strong>破壁聊天与三合一悬浮球：</strong>集中打开破壁聊天、提示词查看器和快捷操作。</li>
        <li><strong>更自由的生图配置：</strong>配置 NAI 参数、提示词与多套方案，剧情和面对面按实际出镜角色使用参考图。</li>
        <li><strong>语音陪伴：</strong>支持 Fish Audio、ElevenLabs 等语音服务，按角色绑定音色。</li>
        <li><strong>我的日记与偷看：</strong>日记、备忘录、角色阅读和偷看观后感。</li>
        <li><strong>高度自定义剧情：</strong>调整文风、样式、状态栏与小剧场；独立剧情可选开场记忆，成品双列集中查看，普通分线一键合并。</li>
        <li><strong>收藏扩展：</strong>收藏聊天、栖所、剧情和面对面内容，在反查岗中展示获准查看的真实收藏。</li>
        <li><strong>图片专项备份：</strong>扫描四个模块的图片，单独或随常规备份导出，导入后自动匹配补图。</li>
      </ul></section>
      <p className="update-welcome-thanks">感谢 <a href="https://github.com/jianchu-in/momo.float.phone/pull/34" target="_blank" rel="noreferrer">alexsiszhang-cmd</a> 的一起听与聊天美化贡献，也感谢每一份反馈和建议。<br/>更多细节，邀你亲自发现～</p>
    </div>
    <footer>{error&&<p role="alert">{error}</p>}<button type="button" className="ui-btn ui-btn-primary" disabled={remaining>0||saving} onClick={()=>void acknowledge()}>{saving?"正在保存…":remaining?`开始探索 · ${remaining} 秒后可点击`:"开始探索"}</button></footer>
  </section></div>;
}
