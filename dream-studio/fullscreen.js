// Native fullscreen is optional (notably iPhone Safari and embedded webviews).
// Visual fullscreen is independent, immediate and reversible.
export function nativeFull(doc){return !!(doc.fullscreenElement||doc.webkitFullscreenElement)}
export async function requestNativeFull(doc){if(nativeFull(doc))return true;const el=doc.documentElement,fn=el.requestFullscreen||el.webkitRequestFullscreen;if(!fn)return false;try{await fn.call(el);return nativeFull(doc)}catch{return false}}
export async function exitNativeFull(doc){if(!nativeFull(doc))return;const fn=doc.exitFullscreen||doc.webkitExitFullscreen;if(fn)try{await fn.call(doc)}catch{}}
export function viewportSize(win){return {width:Math.round(win.visualViewport?.width||win.innerWidth),height:Math.round(win.visualViewport?.height||win.innerHeight)}}
