(() => {
  const el=id=>document.getElementById(id);
  for(const {name} of window.RESOURCE_CATALOG) el('course').add(new Option(name,name));
  const form=el('submission'), button=form.querySelector('button'), status=el('status');
  form.onsubmit=async event=>{
    event.preventDefault();
    if(button.disabled) return;
    const file=el('attachment').files[0], n=el('title').value.trim();
    const e={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png'}[file?.type];
    if(!n) return status.textContent='请填写资料名称。';
    if(!e || !file.size || file.size>10485760) return status.textContent='请选择 10 MB 以内的非空 PDF、JPG 或 PNG 文件。';
    button.disabled=true;
    status.textContent='正在上传，请勿关闭页面…';
    try {
      const path=await papersAPI.rpc('reserve',{c:el('course').value,n,d:el('notes').value.trim(),e});
      await papersAPI.upload(path,file);
      form.reset();
      status.textContent='上传成功，资料已进入审核队列。通过后会显示在对应课程下。';
    } catch {
      status.textContent='未能确认上传成功，请检查网络或稍后重试。';
    } finally {button.disabled=false;}
  };
})();
