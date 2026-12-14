// 모바일(760px 이하)에서 상단 메뉴를 햄버거 버튼 + 펼침 메뉴로 바꾼다. 데스크톱 화면은 그대로다.
(function () {
  const nav = document.querySelector('header .nav');
  const links = nav && nav.querySelector('.nav-links');
  if (!links) return;
  const header = nav.closest('header');

  // 지금 보고 있는 탭 표시 (글 화면은 Note/Method 중 해당하는 쪽)
  const here = location.pathname.split('/').pop() || 'index.html';
  const q = new URLSearchParams(location.search);
  const type = here === 'post.html' ? (q.get('p') || '').split('/')[0] : q.get('type') || 'note';
  links.querySelectorAll('a').forEach(a => {
    const [file, query] = a.getAttribute('href').split('?');
    const match = file === here ? !query || new URLSearchParams(query).get('type') === type
      : here === 'post.html' && file === 'list.html' && new URLSearchParams(query).get('type') === type;
    if (match) a.setAttribute('aria-current', 'page');
  });

  links.id = links.id || 'site-menu';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-controls', links.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', '메뉴 열기');
  btn.innerHTML = '<span></span><span></span><span></span>';
  nav.appendChild(btn);
  nav.classList.add('has-toggle');

  const set = open => {
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!header.classList.contains('menu-open')); });
  links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('menu-open')) { set(false); btn.focus(); } });
  matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
