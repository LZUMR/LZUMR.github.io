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
    if (!res.ok) {
      const info = await res.json().catch(()=>({}));
      throw Object.assign(new Error(String(res.status)), {code:info?.error_code, status:res.status});
    }
    return data ? res.json() : res.blob();
  }
  const rpc = (name,args)=>request('/rest/v1/rpc/'+name,args);
  const object = '/storage/v1/object/papers/';
  return {rpc, async login(email,password) {
    token = null;
    const session = await request('/auth/v1/token?grant_type=password',{email,password});
    if (!session.access_token) throw new Error('session');
    token = session.access_token;
    try {
      if (await rpc('is_reviewer',{}) !== true) throw new Error('not_reviewer');
    } catch (err) {
      token = null;
      throw err;
    }
  }, upload:(path,file)=>request(object+path,file),
  async read(path) {
    const blob = await request('/storage/v1/object/authenticated/papers/'+path);
    const mime = {pdf:'application/pdf',jpg:'image/jpeg',png:'image/png'}[path.split('.').pop()];
    if (!mime || blob.type!==mime) throw new Error('type');
    return URL.createObjectURL(blob);
  }};
})();
