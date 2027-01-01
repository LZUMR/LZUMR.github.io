window.papersAPI = (() => {
  const base = 'https://qkufkbfosngjzfegrksu.supabase.co';
  const apikey = 'sb_publishable_xpf60MzrC7Jaz1pNVMIpXg_TLLMBxUq';
  let token;
  async function request(path, data) {
    const headers = {apikey};
    if (token) headers.Authorization = 'Bearer ' + token;
    const file = data instanceof Blob;
    if (data) headers['Content-Type'] = file ? data.type : 'application/json';
    const res = await fetch(base + path, {headers,method:data?'POST':'GET',body:file?data:JSON.stringify(data)});
    if (!res.ok) throw new Error(String(res.status));
    return data ? res.json() : res.blob();
  }
  const rpc = (name,args)=>request('/rest/v1/rpc/'+name,args);
  const object = '/storage/v1/object/papers/';
  return {rpc, async login(email,password) {
    token = (await request('/auth/v1/token?grant_type=password',{email,password})).access_token;
    if (!await rpc('is_reviewer',{})) {token=null; throw new Error('403');}
  }, upload:(path,file)=>request(object+path,file),
  async read(path) {
    const blob = await request('/storage/v1/object/authenticated/papers/'+path);
    const mime = {pdf:'application/pdf',jpg:'image/jpeg',png:'image/png'}[path.split('.').pop()];
    if (!mime || blob.type!==mime) throw new Error('type');
    return URL.createObjectURL(blob);
  }};
})();
