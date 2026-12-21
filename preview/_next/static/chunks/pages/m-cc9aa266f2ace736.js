(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[949],{1289:(e,t,a)=>{(window.__NEXT_P=window.__NEXT_P||[]).push(["/m",function(){return a(8370)}])},5105:(e,t,a)=>{e.exports=a(6758)},6182:(e,t,a)=>{"use strict";a.d(t,{HH:()=>s,iX:()=>d});let n=new Set(["__typename","_sys","_internalSys","_values","_internalValues","_content_source","_tina_metadata"]),i=(e,t,a=[])=>{if(null===t||function(e){let t=typeof e;return"string"===t||"number"===t||"boolean"===t||"undefined"===t||null==e||e instanceof String||e instanceof Number||e instanceof Boolean||!1}(t))return t;if(t instanceof String)return t.valueOf();if(Array.isArray(t))return t.map((t,n)=>i(e,t,[...a,n]));let o={};for(let[r,s]of Object.entries(t))n.has(r)?o[r]=s:o[r]=i(e,s,[...a,r]);return o&&"type"in o&&"root"===o.type?o:{...o,_content_source:{queryId:e,path:a}}},o=`
  [data-tina-field] {
    outline: 2px dashed rgba(34,150,254,0.5);
    transition: box-shadow ease-out 150ms;
  }
  [data-tina-field]:hover {
    outline: 2px solid rgba(34,150,254,1);
    cursor: pointer;
  }
  [data-tina-field-overlay] {
    outline: 2px dashed rgba(34,150,254,0.5);
    position: relative;
  }
  [data-tina-field-overlay]:hover {
    outline: 2px solid rgba(34,150,254,1);
    cursor: pointer;
  }
  [data-tina-field-overlay]::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 20;
    transition: opacity ease-out 150ms;
    background-color: rgba(34,150,254,0.3);
    opacity: 0;
  }
  /*
   * Only the blue fill/wash is gated to hover-capable pointers. On touch
   * screens (hover: none) :hover latches after a tap and never clears; a
   * stuck solid outline is acceptable tap feedback, but the full-bleed wash
   * flooding the tapped element is not. The solid outline above still applies
   * on touch; only the box-shadow wash and the overlay reveal are held back.
   */
  @media (hover: hover) {
    [data-tina-field]:hover {
      box-shadow: inset 100vi 100vh rgba(34,150,254,0.3);
    }
    [data-tina-field-overlay]:hover::after {
      opacity: 1;
    }
  }
`;var r=a(4232);let s=(e,t,a)=>{let n=null==e?void 0:e._content_source;if(!n)return"";let{queryId:i,path:o}=n;if(!t)return`${i}---${o.join(".")}`;let r="number"==typeof a?[...o,t,a]:[...o,t];return`${i}---${r.join(".")}`},l=r.createContext(null);function d(e){let t=JSON.stringify({query:e.query,variables:e.variables}),a=r.useMemo(()=>(e=>{let t=0;for(let a=0;a<e.length;a++)t=(t<<5)-t+e.charCodeAt(a)|0;return Math.abs(t).toString(36)})(t),[t]),n=r.useMemo(()=>{if(e.data)return i(a,JSON.parse(JSON.stringify(e.data)),[])},[e.data,a]),s=function(){let e=r.useContext(l);return r.useMemo(()=>null==e?"undefined"!=typeof window?[window.location.origin]:[]:Array.isArray(e)?[...e]:[e],[e])}(),[d,u]=r.useState(n),[c,p]=r.useState(!1),[f,g]=r.useState(!1),[m,h]=r.useState(!1);return r.useEffect(()=>{p(!0),u(n),parent.postMessage({type:"url-changed"})},[a,n]),r.useEffect(()=>{if(f){let e=function(e){let t,a=e.target.getAttributeNames().find(e=>e.startsWith("data-tina-field"));if(a)e.preventDefault(),e.stopPropagation(),t=e.target.getAttribute(a);else{let a=e.target.closest("[data-tina-field], [data-tina-field-overlay]");if(a){let n=a.getAttributeNames().find(e=>e.startsWith("data-tina-field"));n&&(e.preventDefault(),e.stopPropagation(),t=a.getAttribute(n))}}t&&m&&parent.postMessage({type:"field:selected",fieldName:t},window.location.origin)},t=document.createElement("style");return t.type="text/css",t.textContent=o,document.head.appendChild(t),document.body.classList.add("__tina-quick-editing-enabled"),document.addEventListener("click",e,!0),()=>{document.removeEventListener("click",e,!0),document.body.classList.remove("__tina-quick-editing-enabled"),t.remove()}}},[f,m]),r.useEffect(()=>{(null==e?void 0:e.experimental___selectFormByFormId)&&parent.postMessage({type:"user-select-form",formId:e.experimental___selectFormByFormId()})},[a]),r.useEffect(()=>{let{experimental___selectFormByFormId:t,...n}=e;parent.postMessage({type:"open",...n,id:a},window.location.origin);let o=e=>{"undefined"!=typeof window&&s.includes(e.origin)&&e.source===window.parent&&("quickEditEnabled"===e.data.type&&g(e.data.value),e.data.id===a&&"updateData"===e.data.type&&(u(i(a,JSON.parse(JSON.stringify(e.data.data)),[])),h(!0),document.querySelector("[data-tina-field]")?parent.postMessage({type:"quick-edit",value:!0},window.location.origin):parent.postMessage({type:"quick-edit",value:!1},window.location.origin)))};return window.addEventListener("message",o),()=>{window.removeEventListener("message",o),parent.postMessage({type:"close",id:a},window.location.origin)}},[a,g,s]),{data:d,isClient:c}}},7328:(e,t,a)=>{e.exports=a(9269)},8370:(e,t,a)=>{"use strict";a.r(t),a.d(t,{__N_SSG:()=>u,default:()=>c});var n=a(7876),i=a(4232),o=a(6182),r=a(1318),s=a(7526),l=a(3860);function d(e){let{id:t}=e,{data:a}=(0,o.iX)({query:l.ge,variables:{relativePath:"".concat(t,".json")},data:{model:null}});return(0,i.useEffect)(()=>{a&&a.model&&(0,s.t0)("model",t,a.model)},[a,t]),null}var u=!0;function c(e){let t=(0,s.BY)();return(0,n.jsxs)(r.Z,{settings:e.settings,menuPages:e.menuPages,spa:!0,children:[t?(0,n.jsx)(d,{id:t}):null,null!==t&&(0,n.jsx)(s.Bg,{html:e.html,settings:e.settings,hash:t?"m-".concat(t):"models"})]})}}},e=>{e.O(0,[407,636,593,792],()=>e(e.s=1289)),_N_E=e.O()}]);