export const randomId=()=>Array.from(crypto.getRandomValues(new Uint32Array(2)),v=>v.toString(36)).join('');
