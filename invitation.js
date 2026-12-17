(() => {
  const $ = selector => document.querySelector(selector);
  const cover = $('#cover'), invitation = $('#invitation');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  invitation.inert = true;
  document.documentElement.classList.add('sealed');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let opening = false;
  function unseal(skip = false) {
    if (opening) return;
    opening = true;
    window.scrollTo(0, 0);
    function finish() {
      document.documentElement.classList.remove('sealed', 'opening');
      cover.remove();
      invitation.inert = false;
      invitation.focus({preventScroll: true});
      if (!motion.matches && 'IntersectionObserver' in window) {
        const entry = new IntersectionObserver(items => {
          for (const item of items) if (item.isIntersecting) {
            item.target.classList.remove('waiting');
            entry.unobserve(item.target);
          }
        }, {rootMargin:'0px 0px 50px'});
        document.querySelectorAll('.reveal').forEach(el => {
          if (el.getBoundingClientRect().top > window.innerHeight) {
            el.classList.add('waiting');
            entry.observe(el);
          }
        });
      }
    }
    if (skip || motion.matches) return finish();
    document.documentElement.classList.add('opening');
    setTimeout(finish, 1280);
  }
  $('#open').addEventListener('click', () => unseal());
  $('#skip').addEventListener('click', () => unseal(true));
  const target = Date.parse($('#event').dateTime);
  const units = document.querySelectorAll('.countdown b');
  let next;
  function tick() {
    clearTimeout(next);
    const left = Math.max(0, target - Date.now());
    const seconds = Math.ceil(left / 1000);
    const values = [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
    units.forEach((el,i) => {
      const value = String(values[i]).padStart(2,'0');
      if (el.textContent !== value) el.textContent = value;
    });
    if (left > 0) next = setTimeout(tick, (left % 1000 || 1000) + 6);
  }
  tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('pageshow', tick);
  const result = $('#result'), manual = $('#link');
  $('#share').addEventListener('click', async () => {
    const url = $('link[rel=canonical]').href;
    result.textContent = '';
    manual.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({title:document.title, text:'Shahnawaj & Ishrat — Wedding Reception, 01 January 2027', url});
        return;
      } catch(err) {
        if (err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      result.textContent = 'Invitation link copied';
    } catch {
      manual.value = url;
      manual.hidden = false;
      manual.focus();
      manual.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      manual.hidden = copied;
      result.textContent = copied ? 'Invitation link copied' : 'Select and copy the link below';
      if (copied) $('#share').focus({preventScroll:true});
    }
  });
})();
