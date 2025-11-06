import{d as O,m as b,z as S,E as d,a as B,b as l,i as M,j as V,t as y,u as F,e as a,w as c,Y as z,p as P,g as v,o as k,h as m}from"./index-db23ce2c.js";import{C as H,_ as J,T as I,K}from"./KnowledgeTab-4f3e73b1.js";import{u as Y,f as W}from"./file-30b03652.js";import{d as h}from"./document-81f30655.js";const q={class:"space-y-8"},G={class:"card"},Q={class:"flex items-center justify-between"},X={class:"flex items-center space-x-4"},Z={class:"w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center"},ee={class:"text-xl font-semibold text-gray-900"},te={class:"text-gray-500"},ne={class:"flex items-center space-x-3"},se={class:"card"},oe={class:"card"},ae={class:"flex flex-wrap gap-4"},ue=O({__name:"ResultsPage",setup(le){const C=z(),T=P();Y();const g=b("content"),u=b(null),r=b(null);S(async()=>{await $()});const $=async()=>{const t=C.params.id;if(t)try{u.value=await h.getDocumentStatus(t),r.value=await h.getDocumentResult(t)}catch(e){d.error("加载文档结果失败"),console.error("加载文档结果失败:",e)}},x=t=>{var p;if(!r.value){d.warning("没有可导出的结果");return}const e=`${((p=u.value)==null?void 0:p.name)||"document"}_result.${t}`;let n="";switch(t){case"json":n=JSON.stringify(r.value,null,2);break;case"markdown":n=j(r.value);break;case"html":n=A(r.value);break}const s=new Blob([n],{type:"text/plain"}),i=URL.createObjectURL(s),o=document.createElement("a");o.href=i,o.download=e,document.body.appendChild(o),o.click(),document.body.removeChild(o),URL.revokeObjectURL(i),d.success(`结果已导出为 ${t.toUpperCase()} 格式`)},D=async()=>{if(!r.value){d.warning("没有可复制的结果");return}try{const t=JSON.stringify(r.value,null,2);await navigator.clipboard.writeText(t),d.success("结果已复制到剪贴板")}catch{d.error("复制失败")}},R=()=>{var i,o;if(!((i=r.value)!=null&&i.extractedText)){d.warning("没有可下载的文本内容");return}const t=`${((o=u.value)==null?void 0:o.name)||"document"}_raw.txt`,e=new Blob([r.value.extractedText],{type:"text/plain"}),n=URL.createObjectURL(e),s=document.createElement("a");s.href=n,s.download=t,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(n),d.success("原始文本已下载")},L=()=>{T.push("/upload")},U=()=>{d.info("处理历史功能开发中")},j=t=>{var n,s,i;let e=`# 文档分析结果

`;return t.extractedText&&(e+=`## 提取内容

${t.extractedText}

`),(n=t.semanticAnalysis)!=null&&n.summary&&(e+=`## 内容摘要

${t.semanticAnalysis.summary}

`),((i=(s=t.semanticAnalysis)==null?void 0:s.keywords)==null?void 0:i.length)>0&&(e+=`## 关键词

`,t.semanticAnalysis.keywords.forEach(o=>{e+=`- ${o.text} (${o.score.toFixed(2)})
`}),e+=`
`),e},A=t=>{var e,n,s,i;return`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>文档分析结果</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    .keyword { background: #f0f8ff; padding: 2px 6px; border-radius: 3px; margin-right: 5px; }
  </style>
</head>
<body>
  <h1>文档分析结果</h1>

  <h2>提取内容</h2>
  <p>${((e=t.extractedText)==null?void 0:e.replace(/\n/g,"<br>"))||"无内容"}</p>

  <h2>内容摘要</h2>
  <p>${((n=t.semanticAnalysis)==null?void 0:n.summary)||"无摘要"}</p>

  <h2>关键词</h2>
  <div>
    ${((i=(s=t.semanticAnalysis)==null?void 0:s.keywords)==null?void 0:i.map(o=>`<span class="keyword">${o.text} (${o.score.toFixed(2)})</span>`).join(""))||"无关键词"}
  </div>
</body>
</html>
  `},E=t=>({pdf:"DocumentPdf",docx:"DocumentWord",xlsx:"DocumentExcel"})[t||""]||"Document",N=t=>t?new Date(t).toLocaleDateString("zh-CN"):"";return(t,e)=>{var o,p,w,_;const n=v("el-button"),s=v("el-tab-pane"),i=v("el-tabs");return k(),B("div",q,[e[12]||(e[12]=l("div",{class:"text-center"},[l("h1",{class:"text-3xl font-bold text-gray-900 mb-4"},"结果展示"),l("p",{class:"text-lg text-gray-600"}," 查看文档分析结果和智能体生成的解决方案 ")],-1)),l("div",G,[l("div",Q,[l("div",X,[l("div",Z,[(k(),M(V(E((o=u.value)==null?void 0:o.type)),{class:"w-6 h-6 text-blue-600"}))]),l("div",null,[l("h2",ee,y((p=u.value)==null?void 0:p.name),1),l("p",te,y(F(W)(((w=u.value)==null?void 0:w.size)||0))+" • "+y(N(((_=u.value)==null?void 0:_.uploadedAt)||"")),1)])]),l("div",ne,[a(n,{onClick:e[0]||(e[0]=f=>x("json"))},{default:c(()=>[...e[4]||(e[4]=[m("导出 JSON",-1)])]),_:1}),a(n,{onClick:e[1]||(e[1]=f=>x("markdown"))},{default:c(()=>[...e[5]||(e[5]=[m("导出 Markdown",-1)])]),_:1}),a(n,{type:"primary",onClick:e[2]||(e[2]=f=>x("html"))},{default:c(()=>[...e[6]||(e[6]=[m(" 导出 HTML ",-1)])]),_:1})])])]),l("div",se,[a(i,{modelValue:g.value,"onUpdate:modelValue":e[3]||(e[3]=f=>g.value=f),type:"card"},{default:c(()=>[a(s,{label:"提取内容",name:"content"},{default:c(()=>[a(H,{result:r.value},null,8,["result"])]),_:1}),a(s,{label:"分析结果",name:"analysis"},{default:c(()=>[a(J,{result:r.value},null,8,["result"])]),_:1}),a(s,{label:"模板匹配",name:"templates"},{default:c(()=>[a(I,{result:r.value},null,8,["result"])]),_:1}),a(s,{label:"知识库",name:"knowledge"},{default:c(()=>[a(K,{result:r.value},null,8,["result"])]),_:1})]),_:1},8,["modelValue"])]),l("div",oe,[e[11]||(e[11]=l("h3",{class:"text-lg font-semibold text-gray-900 mb-4"},"快速操作",-1)),l("div",ae,[a(n,{onClick:D},{default:c(()=>[...e[7]||(e[7]=[m("复制结果",-1)])]),_:1}),a(n,{onClick:R},{default:c(()=>[...e[8]||(e[8]=[m("下载原始文本",-1)])]),_:1}),a(n,{onClick:L},{default:c(()=>[...e[9]||(e[9]=[m("处理新文档",-1)])]),_:1}),a(n,{type:"primary",onClick:U},{default:c(()=>[...e[10]||(e[10]=[m(" 查看处理历史 ",-1)])]),_:1})])])])}}});export{ue as default};
