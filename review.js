(() => {
  const el=id=>document.getElementById(id), status=el('status'), queue=el('queue');
  let urls=[];
  function reset() {
    queue.replaceChildren();
    urls.forEach(url=>URL.revokeObjectURL(url));
    urls=[];
  }
  function action(card,label,fn) {
    const b=document.createElement('button');
    b.className='feedback-link';
    b.textContent=label;
    b.onclick=async()=>{
      b.disabled=true;
      try {await fn();} catch {status.textContent='操作失败，请刷新或重新登录。';}
      finally {b.disabled=false;}
    };
    card.append(b);
  }
  async function refresh() {
    reset();
    const items=await papersAPI.rpc('papers',{queue:true});
    status.textContent='待审核 '+items.length+' 份';
    for(const item of items) {
      const card=document.createElement('article');
      card.className='feedback-form';
      const title=document.createElement('strong'), notes=document.createElement('p');
      title.textContent=item.course+' · '+item.name;
      notes.textContent=item.notes;
      card.append(title,notes);
      queue.append(card);
      let shown=false;
      action(card,'预览文件',async()=>{
        if(shown) return;
        const url=await papersAPI.read(item.path);
        urls.push(url);
        const pdf=item.path.endsWith('.pdf');
        const view=document.createElement(pdf?'iframe':'img');
        view.title='资料预览';
        view.style.cssText='width:100%;max-height:70vh;object-fit:contain';
        if(pdf) view.height=540;
        view.src=url;
        card.append(view);
        shown=true;
      });
      for(const accept of [true,false]) {
        const label=accept?'通过并公开':'拒绝投稿';
        action(card,label,async()=>{
          if(accept&&!shown) return status.textContent='请先预览文件。';
          if(!confirm('确认'+label+'《'+item.name+'》？')) return;
          const ok=await papersAPI.rpc('decide',{p:item.path,accept});
          await refresh();
          if(!ok) status.textContent='该稿件已经处理。';
        });
      }
    }
  }
  el('logout').onclick=()=>location.reload();
  el('refresh').onclick=()=>refresh().catch(()=>status.textContent='请重新登录。');
  el('login').onsubmit=async e=>{
    e.preventDefault();
    status.textContent='正在验证…';
    try {
      await papersAPI.login(el('email').value.trim(),el('password').value);
      el('login').hidden=true;
      el('tools').hidden=false;
      el('refresh').click();
    } catch {status.textContent='登录失败，请检查管理员账号、密码或网络连接。';}
    finally {el('password').value='';}
  };
})();
