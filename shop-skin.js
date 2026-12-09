/* ============================================================
   GRAND 天倉 — Shop2000 前台轉換型皮膚
   由 google_ana.aspx 注入一行 <script src> 載入。
   改版只需編輯本檔 + git push，1~2 分鐘自動生效。
   設計目標：安心信任 + 購買慾望 + 喜悅好逛 + 連續導購不猶豫。
   原則：不刪除 #div_login（保留管理員登入）。
   ============================================================ */
(function () {
  'use strict';
  // James 12/09：前後台一律隱藏 Shop2000 內建黑色防詐騙彈窗 #sysnote（放在後台 return 之前）
  try {
    var hideNote = document.createElement('style'); hideNote.id = 'gp-hide-sysnote';
    hideNote.textContent = '#sysnote{display:none!important}';
    (document.head || document.documentElement).appendChild(hideNote);
  } catch (e) {}
  // 後台大多不套用皮膚，但允許 mem_login_pop.aspx 執行（用來處理登入後的 top-level 導向）
  if (location.pathname.indexOf('/shop2000_prog') === 0 && location.pathname.indexOf('/shop2000_prog/member/mem_login_pop.aspx') !== 0) return; // 後台不套

  var STORE = '/product'; // 官網本站商品列表(漂亮格已套);原外部目錄 jjahao.github.io/grand 已淘汰
  var LINE = 'https://line.me/ti/p/~@562spzag';
  var MEMBER = 'https://grand.shop2000.com.tw/member'; // 會員中心
  var ORDER = 'https://grand.shop2000.com.tw/member/my_order'; // 訂單歷史
  var LOGIN = 'https://grand.shop2000.com.tw/shop2000_prog/member/mem_login_pop.aspx?vdir=grand'; // 會員登入頁（vdir 必填，空值會導致登入後「帳號格式錯誤」）
  var MEMBER_CAT_CACHE_VERSION = '20260714a';
  var MEMBER_CAT_CACHE_KEYS = ['grand_main_cats', 'grand_virtual_cats', 'grand_virtual_active'];

  function clearMemberCategoryCache() {
    try {
      for (var i = 0; i < MEMBER_CAT_CACHE_KEYS.length; i++) sessionStorage.removeItem(MEMBER_CAT_CACHE_KEYS[i]);
    } catch (e) {}
  }

  function initializeMemberCategoryCache() {
    try {
      if (sessionStorage.getItem('grand_member_cat_cache_version') !== MEMBER_CAT_CACHE_VERSION) {
        clearMemberCategoryCache();
        sessionStorage.setItem('grand_member_cat_cache_version', MEMBER_CAT_CACHE_VERSION);
      }
    } catch (e) {}
  }

  function openGrandLogin(event){
    if(event && event.preventDefault){
      event.preventDefault();
    }
    if (openLoginOverlay()) return false; // 統一使用 GRAND 皮膚彈窗，避免露出 Shop2000 舊介面
    try{
      if(typeof show_hs === 'function'){
        show_hs('iframe','/shop2000_prog/member/mem_login_pop.aspx?vdir=grand','320','400');
        startLoginWatch();
        return false;
      }
    }catch(e){}
    location.href = LOGIN;
    return false;
  }

  function interceptLoginLinks(){
    try{
      var anchors = document.querySelectorAll('a[href*="/shop2000_prog/member/mem_login_pop.aspx"]');
      for(var i=0;i<anchors.length;i++){
        var a = anchors[i];
        if(!a.dataset.grandLoginBound){
          a.dataset.grandLoginBound = '1';
          a.addEventListener('click', function(e){
            openGrandLogin(e);
          }, false);
        }
      }
    }catch(e){}
  }

  /* === 登入循環修復（2026-06-15）===
     舊版在 mem_login_pop 與 top-level 都有「偵測頁面出現『會員/登入/歡迎』字樣 →
     自動跳轉 /member/my_order」的邏輯，再加 setInterval 每秒重跑。
     但「會員」二字在登入頁與幾乎每個頁面選單都存在，未登入時就狂觸發：
     跳 /member/my_order → 未登入被踢回登入頁 → 又偵測到「會員」→ 再跳 = 無限循環。
     已整段移除。登入後去向改由 Shop2000 原生 http_ref 處理，皮膚不再強制跳轉。 */
  if (location.pathname.indexOf('/shop2000_prog/member/mem_login_pop.aspx') === 0) {
    (function () {
      // 只做一件安全的事：若登入後去向(http_ref)是空的，預設回乾淨首頁(已登入態)。
      // 不做任何關鍵字偵測、不設 interval，避免循環。
      function setHttpRefIfEmpty() {
        try {
          var form = document.forms['form_login_mem'] || document.querySelector('form[name="form_login_mem"]') || document.querySelector('form');
          if (!form) return;
          // Shop2000 可能用 form.submit() 送出，該方法不會觸發 submit 事件。
          // 因此登入表單一出現就先清掉上一位會員的分類快取，避免權限清單交叉沿用。
          clearMemberCategoryCache();
          var http = form.elements['http_ref'];
          if (http && !http.value) {
            // 優先用網址帶來的 http_ref（引導卡登入鈕會帶原商品頁路徑），登入後直接回去
            var m = location.search.match(/[?&]http_ref=([^&]+)/);
            var ref = m ? decodeURIComponent(m[1]) : '';
            http.value = (ref && ref.charAt(0) === '/') ? ref : '/';
          }
          var vdir = form.elements['vdir'];
          if (vdir && !vdir.value) vdir.value = 'grand'; // 空值會導致登入後「帳號格式錯誤」
          if (!form.dataset.grandMemberCategoryResetBound) {
            form.dataset.grandMemberCategoryResetBound = '1';
            form.addEventListener('submit', clearMemberCategoryCache);
          }
        } catch (e) {}
      }
      window.addEventListener('load', setHttpRefIfEmpty);
      try { document.addEventListener('DOMContentLoaded', setHttpRefIfEmpty); } catch (e) {}
    })();
  }

  // 攔截站內會員登入連結（改用原生彈窗，若可用）。純綁定，不跳轉。
  (function () {
    interceptLoginLinks();
    try { document.addEventListener('DOMContentLoaded', interceptLoginLinks); } catch (e) {}
    // 皮膚的頂部列／會員引導會稍後動態插入；用事件委派確保所有新入口也不會跳去舊版裸頁。
    try {
      document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a') : null;
        if (!a || a.dataset.grandLoginBound) return;
        if ((a.getAttribute('href') || '').indexOf('/shop2000_prog/member/mem_login_pop.aspx') === -1) return;
        openGrandLogin(e);
      }, true);
    } catch (e) {}
  })();

  // 從目錄帶 ?gm=join/login 過來 → 在 Shop2000 網域內同站轉址到會員頁，
  // 避免「跨站(jjahao→shop2000)註冊/登入後又被導回靜態目錄」造成 405。
  (function () {
    var gm = (location.search.match(/[?&]gm=(join|login|center)/) || [])[1];
    if (gm) {
      // 先把網址的 ?gm 清掉，否則登入頁的 http_ref(=來源頁) 會帶 ?gm，
      // 登入完跳回 ?gm 又被轉去登入 → 死循環(看似「登入後不動」)。
      try { history.replaceState(null, '', '/'); } catch (e) {}
      location.replace(gm === 'login' ? LOGIN : MEMBER);
    }
  })();
  var QR_LINE = 'https://img2.shop2000.com.tw/75210/self/j20251111100158_o.jpg';
  var QR_WECHAT = 'https://img2.shop2000.com.tw/75210/self/j20230428133953_o.jpg';

  /* 精品分類 showcase 版位（先用精緻漸層底圖佔位；日後把 img 換成真照片即可）
     要換真照片：把該分類的 img 設成你的圖片網址（建議放 jjahao.github.io/grand/showcase/xxx.jpg）。 */
  var SHOW = 'https://jjahao.github.io/grand/showcase/';
  var CATS = [
    { name: '日本百貨禮品', en: 'DEPARTMENT GIFTS', ic: '🎁', img: SHOW + 'gift.jpg', g: 'linear-gradient(150deg,#5A1F2B,#8E3247)' },
    { name: 'MDM 直購', en: 'MDM DIRECT', ic: '🛍️', img: SHOW + 'shopping.jpg', g: 'linear-gradient(150deg,#3A2415,#6B4423)' },
    { name: '好市多代購', en: 'COSTCO', ic: '📦', img: SHOW + 'costco.jpg', g: 'linear-gradient(150deg,#123A2E,#1E6B52)' },
    { name: '名牌精品', en: 'LUXURY', ic: '👜', img: SHOW + 'luxury.jpg', g: 'linear-gradient(150deg,#1A1A1F,#3A3A45)' },
    { name: '美妝藥妝', en: 'BEAUTY', ic: '💄', img: SHOW + 'beauty.jpg', g: 'linear-gradient(150deg,#5A2540,#9E4470)' },
    { name: '零食爆品', en: 'SNACKS', ic: '🍫', img: SHOW + 'snacks.jpg', g: 'linear-gradient(150deg,#6B3410,#C25E1E)' }
  ];

  function isHome() {
    var p = location.pathname.replace(/\/+$/, '');
    return p === '' || /\/(index|default)(\.\w+)?$/i.test(p);
  }

  function ensureViewport() {
    if (document.querySelector('meta[name=viewport]')) return;
    var mt = document.createElement('meta');
    mt.name = 'viewport';
    mt.content = 'width=device-width, initial-scale=1';
    (document.head || document.documentElement).appendChild(mt);
  }

  function injectCSS() {
    if (document.getElementById('grand-skin-css')) return;
    var css = document.createElement('style');
    css.id = 'grand-skin-css';
    css.textContent = [
      /* 商品頁頂部會員列（全域，獨立於 buildPrettyList；電腦版顯示、手機隱藏因首頁已有 gh-mbar） */
      '#gp-topbar{display:none}',
      '@media(min-width:768px){#gp-topbar{display:flex!important;align-items:center;gap:0;background:#232F3E;padding:8px 18px;margin:0 0 8px;position:relative;z-index:100;max-width:1000px;margin-left:auto;margin-right:auto}}',
      '#gp-topbar a{color:#ddd!important;text-decoration:none;font-size:13px;padding:2px 14px;border-right:1px solid #445;white-space:nowrap}',
      '#gp-topbar a:last-child{border-right:0}',
      '#gp-topbar a:hover{color:#FFD814!important}',
      '#gp-topbar a.tb-home{color:#fff!important;font-weight:700}',
      /* ISSUE-106 R2：只套用在皮膚自建的列表卡片 */
      '.gp-track{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.92);border:1px solid #e3e6e6;box-shadow:0 1px 4px rgba(0,0,0,.12);cursor:pointer;padding:0;z-index:20;display:flex;align-items:center;justify-content:center;transition:transform .15s ease,border-color .15s,background .15s}',
      '.gp-track:before{content:"";position:absolute;width:44px;height:44px;left:-5px;top:-5px}',
      '.gp-track:hover{transform:scale(1.06)}.gp-track svg{width:21px;height:21px;pointer-events:none}',
      '.gp-track.on{background:#FFF3F1;border-color:#F4C7C2}.gp-track.on path{fill:#E23B2E;stroke:#E23B2E}',
      '.gp-track.pop{animation:gpTrackPop .22s ease}@keyframes gpTrackPop{50%{transform:scale(1.25)}}',
      '#gp-track-toast{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:10020;background:#232F3E;color:#fff;border-radius:24px;padding:10px 16px;box-shadow:0 5px 18px rgba(0,0,0,.28);font-size:13px;white-space:nowrap}',
      '#gp-track-toast a{color:#FFD814!important;font-weight:800;margin-left:10px}',
      /* ---- 配色（暖白安心底 + 珊瑚橙催單 + 綠信任 + 金精緻；更亮更喜悅） ---- */
      ':root{--bg:#FFF7EF;--ink:#2B201A;--ink2:#8A7A6C;--buy:#FF5B2E;--buy2:#FF8A5B;--line:#06C755;--gold:#CDA349;--card:#fff;--hair:#F1E7D9;--wine:#2E1C24}',
      'body,td,th,select,input,textarea,button,a{font-family:-apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif!important}',
      'body{background:var(--bg)!important;color:var(--ink)!important}',
      'html{-webkit-text-size-adjust:100%}',
      '#main_width{max-width:1000px!important;margin:0 auto!important;background:var(--bg)!important}',
      '.left_td{display:none!important}',
      '.right_td{width:100%!important;padding:0!important}',
      '#main_width img,#main_width video,#main_width iframe{max-width:100%!important;height:auto}',
      'img[src*="/banner.jpg"]{display:none!important}',
      '#main_width img[src*="/pattern/207097/"]{display:none!important}',
      '#main_width img[src*="/self/"]{width:128px!important;height:128px!important;object-fit:contain;border:1px solid var(--hair);border-radius:10px;background:#fff;padding:4px}',
      '@media(max-width:1000px){#main_width,.right_td{max-width:100%!important;width:100%!important}}',

      /* ============ 首頁 LANDING ============ */
      '#grand-landing{max-width:780px;margin:0 auto;padding:0 0 100px}',
      '#grand-landing *{box-sizing:border-box}',
      '.gl-sec{padding:30px 18px}',
      '.gl-h2{font-size:20px;font-weight:900;text-align:center;margin:0 0 4px;letter-spacing:-.3px}',
      '.gl-h2 small{display:block;font-size:11px;font-weight:700;color:var(--gold);letter-spacing:2.5px;margin-bottom:8px}',
      /* HERO（精緻暖酒紅，名牌感 + 溫暖） */
      '#gl-hero{background:radial-gradient(120% 90% at 50% 0%,rgba(205,163,73,.22),transparent 55%),linear-gradient(160deg,var(--wine) 0%,#4A2A22 55%,#6B3A28 100%);color:#fff;text-align:center;padding:40px 22px 32px}',
      '#gl-hero .eye{font-size:12px;letter-spacing:3px;color:var(--gold);font-weight:700;margin:0 0 10px}',
      '#gl-hero h1{font-size:33px;font-weight:900;letter-spacing:-1px;margin:0 0 8px}',
      '#gl-hero .sub{font-size:14px;color:#EDE0D2;margin:0 0 22px;line-height:1.6}',
      '.gh-member{display:flex;gap:9px;justify-content:center;margin:14px auto 0;max-width:340px}',
      '.ghm{flex:1;text-align:center;padding:11px 8px;border-radius:24px;font-size:14px;font-weight:800;text-decoration:none}',
      '.ghm-join{background:#fff;color:var(--wine)!important}',
      '.ghm-login{background:transparent;color:#fff!important;border:1.5px solid rgba(255,255,255,.55)}',
      '.gh-center{display:block;max-width:340px;margin:9px auto 0;text-align:center;padding:10px;border-radius:24px;font-size:13px;font-weight:800;text-decoration:none;background:rgba(205,163,73,.18);color:var(--gold)!important;border:1px solid rgba(205,163,73,.5)}',
      '.gl-cta{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:34px;padding:16px 24px;font-size:16px;font-weight:900;text-decoration:none;line-height:1;border:0;cursor:pointer;width:100%;max-width:340px;margin:0 auto}',
      '.gl-buy{background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff!important;box-shadow:0 8px 22px rgba(255,91,46,.42)}',
      '.gl-buy:active{transform:scale(.98)}',
      '.gl-lineb{background:var(--line);color:#fff!important;box-shadow:0 6px 16px rgba(6,199,85,.32)}',
      '.gl-ghost{background:transparent;color:#fff!important;border:1.5px solid rgba(255,255,255,.55)}',
      '.gl-btns{display:flex;flex-direction:column;gap:10px;align-items:center}',
      /* 精品分類 showcase */
      '#gl-show{padding:22px 14px 8px}',
      '.gl-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:11px;max-width:700px;margin:0 auto}',
      '@media(min-width:620px){.gl-grid{grid-template-columns:repeat(3,1fr)}}',
      '.gl-tile{position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;text-decoration:none;display:block;box-shadow:0 4px 14px rgba(80,40,20,.12)}',
      '.gl-tile .bg{position:absolute;inset:0;background-size:cover;background-position:center}',
      '.gl-tile .ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.5))}',
      '.gl-tile .tx{position:absolute;left:0;right:0;bottom:0;padding:12px 13px;color:#fff;text-align:left}',
      '.gl-tile .ic{font-size:24px;line-height:1}',
      '.gl-tile .nm{font-size:15px;font-weight:900;margin-top:3px;text-shadow:0 1px 3px rgba(0,0,0,.4)}',
      '.gl-tile .en{font-size:9px;letter-spacing:1.5px;color:var(--gold);font-weight:700}',
      '.gl-tile .go{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.92);color:var(--ink);font-size:10px;font-weight:800;padding:4px 9px;border-radius:20px}',
      '.gl-tile:active{transform:scale(.985)}',
      /* 軟性會員提示帶 */
      '#gl-gate{margin:16px auto 0;max-width:560px;background:#fff;border:1px dashed var(--gold);border-radius:14px;padding:16px 18px;text-align:center}',
      '#gl-gate .gt{font-size:14px;font-weight:800;margin:0 0 4px}',
      '#gl-gate .gd{font-size:12px;color:var(--ink2);margin:0 0 12px}',
      '#gl-gate .gbtns{display:flex;gap:9px;justify-content:center;flex-wrap:wrap}',
      '.gl-mini{font-size:13px;font-weight:800;text-decoration:none;border-radius:24px;padding:10px 18px}',
      '.gl-mini.j{background:var(--ink);color:#fff!important}',
      '.gl-mini.o{background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff!important}',
      /* 信任徽章 */
      '#gl-trust{background:#fff;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair)}',
      '.gl-badges{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;max-width:520px;margin:0 auto}',
      '.gl-badge{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:700;color:var(--ink)}',
      '.gl-badge .ic{font-size:20px;flex:0 0 auto}',
      /* 價值卡 */
      '.gl-cards{display:grid;gap:12px;max-width:560px;margin:14px auto 0}',
      '.gl-card{background:#fff;border:1px solid var(--hair);border-radius:14px;padding:16px;display:flex;gap:13px;align-items:flex-start}',
      '.gl-card .ic{font-size:26px;flex:0 0 auto;line-height:1}',
      '.gl-card .tt{font-size:15px;font-weight:900;margin:0 0 3px}',
      '.gl-card .ds{font-size:13px;color:var(--ink2);line-height:1.55;margin:0}',
      /* 橙色 CTA 帶 */
      '#gl-band{background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff;text-align:center;padding:34px 22px}',
      '#gl-band .bt{font-size:19px;font-weight:900;margin:0 0 16px;line-height:1.4}',
      '#gl-band .gl-cta{background:#fff;color:var(--buy)!important;box-shadow:0 8px 22px rgba(0,0,0,.18)}',
      /* LINE / QR（改淺色清爽，更乾淨亮眼） */
      '#gl-line{background:linear-gradient(180deg,#F1FBF5,#E6F7EC);text-align:center;border-top:1px solid #D6EFDD}',
      '#gl-line .gl-h2{color:var(--ink)}',
      '#gl-line .gl-h2 small{color:var(--line)}',
      '#gl-line .desc{font-size:13px;color:var(--ink2);margin:0 0 18px}',
      '.gl-qrs{display:flex;gap:18px;justify-content:center;margin:18px 0 0;flex-wrap:wrap}',
      '.gl-qr{background:#fff;border-radius:14px;padding:9px;width:140px;box-shadow:0 4px 14px rgba(6,150,70,.12)}',
      '.gl-qr img{width:124px;height:124px;object-fit:contain;display:block;border-radius:6px}',
      '.gl-qr .lb{font-size:12px;font-weight:700;color:var(--ink);margin-top:7px;line-height:1.3}',
      '.gl-qr .lb b{color:var(--line)}',
      /* 資訊頁尾 */
      '#gl-info{text-align:center;color:var(--ink2);font-size:13px;line-height:1.9}',
      '#gl-info .row{margin:2px 0}',
      '#gl-info b{color:var(--ink)}',
      /* 底部常駐購買 bar */
      '#grand-fab{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9000;background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff!important;font-size:16px;font-weight:900;text-decoration:none;padding:15px 34px;border-radius:32px;box-shadow:0 8px 24px rgba(255,91,46,.5);display:flex;align-items:center;gap:9px;white-space:nowrap}',
      '#grand-fab:active{transform:translateX(-50%) scale(.97)}',
      /* 會員選單（ISSUE-136）：收合成右下角小圓鈕，點開才向上展開三顆連結。
         舊版釘在畫面中央偏下、每頁常駐，手機三顆擠成一坨會蓋住表單/結帳的送出鍵。 */
      '#grand-member-panel{position:fixed;right:14px;bottom:14px;z-index:9001;display:flex;flex-direction:column;align-items:flex-end;gap:10px}',
      '@media(max-width:520px){#grand-member-panel{right:12px;bottom:calc(12px + env(safe-area-inset-bottom))}}',
      '#gmp-links{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin:0 2px 2px 0;opacity:0;transform:translateY(10px) scale(.96);transform-origin:bottom right;pointer-events:none;transition:opacity .16s ease,transform .16s ease}',
      '#grand-member-panel.gmp-open #gmp-links{opacity:1;transform:none;pointer-events:auto}',
      '#gmp-links a{display:flex;align-items:center;gap:8px;min-width:150px;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:800;font-size:14px;line-height:1.2;white-space:nowrap;color:var(--ink);background:#fff;border:1px solid rgba(189,152,104,.35);box-shadow:0 10px 26px rgba(66,35,20,.16)}',
      '#gmp-links a.gm-primary{background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff!important;border-color:transparent;box-shadow:0 12px 26px rgba(255,91,46,.34)}',
      '#gmp-links a.gm-secondary{background:rgba(255,255,255,.98);color:var(--ink)!important}',
      '#gmp-links a.gm-secondary:active{background:rgba(255,242,231,.95)}',
      '#gmp-toggle{width:56px;height:56px;flex:0 0 auto;padding:0;border:0;border-radius:50%;cursor:pointer;background:linear-gradient(135deg,var(--buy),var(--buy2));color:#fff;font-size:23px;line-height:1;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(255,91,46,.45);-webkit-user-select:none;user-select:none;transition:transform .16s ease,background .16s ease}',
      '#gmp-toggle:active{transform:scale(.94)}',
      '#grand-member-panel.gmp-open #gmp-toggle{background:#232F3E;box-shadow:0 10px 26px rgba(0,0,0,.3)}',
      /* ISSUE-153：原釘死 left:6px;bottom:8px 會與 Shop2000 內建底部三條線選單重疊。
         頂角兩頁都被佔（首頁標語條／商品頁搜尋列），改放左側邊緣垂直置中＝兩頁皆空的唯一空檔。店長專用、故意做淡。 */
      '#grand-admin{position:fixed;left:2px;top:50%;transform:translateY(-50%);bottom:auto;z-index:60;font-size:11px;color:#c4c4c4;opacity:.5;cursor:pointer;padding:6px 6px;-webkit-user-select:none;user-select:none;writing-mode:vertical-rl}',
      '#grand-admin:hover{opacity:1;color:#888}',
      '#grand-login-wrap{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px}',
      '#grand-login-wrap.hide{display:none!important}',
      '#grand-login-wrap #div_login{display:block!important;position:relative;z-index:9999;margin:0!important}',
      /* James 12/09：隱藏 Shop2000 平台內建黑色防詐騙彈窗 #sysnote */
      '#sysnote{display:none!important}',
      /* ===== 新首頁：乾淨專業大公司風（與商品頁同套） ===== */
      '#grand-landing{background:#fff!important}',
      '.gh-top{background:#232F3E;color:#fff;text-align:center;font-size:12px;padding:7px 12px;letter-spacing:.5px}',
      '#gh-hero{background:linear-gradient(180deg,#fff,#F7F4EF);padding:34px 18px 30px;text-align:center;border-bottom:1px solid #eee}',
      '#gh-hero .brand{font-size:13px;letter-spacing:4px;color:#B8860B;font-weight:800;margin:0}',
      '#gh-hero h1{font-size:30px;font-weight:900;margin:8px 0 6px;letter-spacing:-.5px;color:#0F1111}',
      '#gh-hero .sub{font-size:14px;color:#565959;line-height:1.7;margin:0 0 20px}',
      '.gh-ctas{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
      '.gh-cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 34px;border-radius:25px;font-size:16px;font-weight:800;text-decoration:none;border:0;cursor:pointer;white-space:nowrap}',
      '.gh-cta.buy{background:#FFD814;color:#0F1111!important;box-shadow:0 6px 18px rgba(255,153,0,.35)}',
      '.gh-cta.buy:active{transform:scale(.98)}',
      '.gh-cta.line{background:#06C755;color:#fff!important}',
      '.gh-mbar{display:flex;gap:8px;justify-content:center;margin:16px auto 0;max-width:430px}',
      '.gh-mbar a{flex:1;text-align:center;padding:10px 6px;border:1px solid #d5d9d9;border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;color:#0F1111!important;background:#fff}',
      '.gh-mbar a.j{background:#0F1111;color:#fff!important;border-color:#0F1111}',
      '.gh-sec{padding:30px 18px;max-width:1180px;margin:0 auto}',
      '.gh-h2{font-size:20px;font-weight:900;text-align:center;margin:0 0 4px;color:#0F1111}',
      '.gh-h2 .en{display:block;font-size:11px;letter-spacing:3px;color:#B8860B;font-weight:800;margin-bottom:6px}',
      '.gh-cats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:760px;margin:18px auto 0}',
      '@media(min-width:620px){.gh-cats{grid-template-columns:repeat(6,1fr)}}',
      '.gh-cat{display:flex;flex-direction:column;align-items:center;gap:7px;padding:16px 8px;border:1px solid #e3e6e6;border-radius:12px;text-decoration:none;color:#0F1111!important;background:#fff}',
      '.gh-cat:hover{box-shadow:0 4px 14px rgba(0,0,0,.1)}',
      '.gh-cat .ic{font-size:28px;line-height:1}.gh-cat .nm{font-size:12.5px;font-weight:700}',
      '.gh-trust{background:#F7F8F8;border-top:1px solid #eee;border-bottom:1px solid #eee;max-width:none}',
      '.gh-tg{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;max-width:680px;margin:0 auto}',
      '@media(min-width:620px){.gh-tg{grid-template-columns:repeat(4,1fr)}}',
      '.gh-ti{text-align:center}.gh-ti .ic{font-size:26px}.gh-ti .t{font-size:14px;font-weight:800;margin:6px 0 3px;color:#0F1111}.gh-ti .d{font-size:11.5px;color:#565959;line-height:1.5}',
      '.gh-band{background:#232F3E;color:#fff;text-align:center;padding:34px 18px}',
      '.gh-band .t{font-size:21px;font-weight:900;margin:0 0 16px;line-height:1.4}',
      '.gh-band .gh-cta.buy{box-shadow:0 6px 18px rgba(0,0,0,.3)}',
      '.gh-line{background:linear-gradient(180deg,#F1FBF5,#E6F7EC);max-width:none;text-align:center}',
      '.gh-linedesc{font-size:13px;color:#565959;margin:0 0 6px}',
      '.gh-qrs{display:flex;gap:18px;justify-content:center;margin:18px 0 0;flex-wrap:wrap}',
      '.gh-qr{background:#fff;border-radius:12px;padding:10px;width:146px;box-shadow:0 3px 12px rgba(6,150,70,.12)}',
      '.gh-qr img{width:126px;height:126px;object-fit:contain;display:block;border-radius:6px}',
      '.gh-qr .lb{font-size:12px;font-weight:700;margin-top:7px;color:#0F1111}.gh-qr .lb b{color:#06C755}',
      '#gh-foot{text-align:center;color:#565959;font-size:12.5px;line-height:1.9;padding:26px 18px;border-top:1px solid #eee}',
      '#gh-foot b{color:#0F1111}',
      '#gh-fab{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9000;background:#FFD814;color:#0F1111!important;font-weight:800;font-size:16px;padding:14px 34px;border-radius:28px;box-shadow:0 8px 24px rgba(255,153,0,.45);text-decoration:none;white-space:nowrap}',
      '#gh-fab:active{transform:translateX(-50%) scale(.97)}',
      '#gh-copy{text-align:center;color:#555;font-size:12px;padding:10px 18px 88px;clear:both}'
    ].join('');
    (document.head || document.documentElement).appendChild(css);
  }

  function tilesHTML() {
    return CATS.map(function (c) {
      // 預設用漸層底；日後換真照片：把 background 改成 url(...)
      var bg = c.img ? 'background-image:url(' + c.img + ')' : 'background:' + c.g;
      return '<a class="gl-tile" href="' + STORE + '">' +
        '<div class="bg" style="' + bg + '"></div><div class="ov"></div>' +
        '<span class="go">看貨 →</span>' +
        '<div class="tx"><div class="ic">' + c.ic + '</div><div class="en">' + c.en + '</div><div class="nm">' + c.name + '</div></div>' +
        '</a>';
    }).join('');
  }

  function landingHTML() {
    var SHOP = '/product'; // 官網本站商品頁(已美化、可直接選購下單)
    var cats = [['🛒', '好市多'], ['💊', '日本藥妝'], ['🍫', '零食爆品'], ['🎁', '百貨禮盒'], ['🏪', '便利商店'], ['📦', 'MDM 批發']];
    var catHTML = cats.map(function (c) {
      return '<a class="gh-cat" href="' + SHOP + '"><span class="ic">' + c[0] + '</span><span class="nm">' + c[1] + '</span></a>';
    }).join('');
    return '' +
    '<div class="gh-top">日本直送・正品保證　|　已含代購服務　|　LINE 專人即時客服</div>' +
    '<section id="gh-hero">' +
      '<p class="brand">GRAND ・ JAPAN BUYING</p>' +
      '<h1>GRAND 天倉</h1>' +
      '<p class="sub">日本各大百貨・量販・批店精選<br>原裝直送台灣到府　每日上新</p>' +
      '<div class="gh-ctas">' +
        '<a class="gh-cta buy" href="' + SHOP + '">🛒 立即選購</a>' +
        '<a class="gh-cta line" href="' + LINE + '" target="_blank" rel="noopener">加 LINE 看新貨</a>' +
      '</div>' +
      '<div class="gh-mbar">' +
        '<a class="j" href="' + MEMBER + '">✨ 加入會員</a>' +
        '<a href="' + LOGIN + '">👤 會員登入</a>' +
        '<a href="' + ORDER + '">📋 會員中心</a>' +
      '</div>' +
    '</section>' +

    '<section class="gh-sec">' +
      '<h2 class="gh-h2"><span class="en">SHOP BY CATEGORY</span>熱門分類</h2>' +
      '<div class="gh-cats">' + catHTML + '</div>' +
    '</section>' +

    '<section class="gh-sec gh-trust">' +
      '<div class="gh-tg">' +
        '<div class="gh-ti"><div class="ic">🗾</div><div class="t">日本直送</div><div class="d">百貨量販原裝<br>直送台灣到府</div></div>' +
        '<div class="gh-ti"><div class="ic">✅</div><div class="t">正品保證</div><div class="d">實體天倉<br>天天收發貨</div></div>' +
        '<div class="gh-ti"><div class="ic">🤝</div><div class="t">代提代付</div><div class="d">免費代提代付<br>您只要挑</div></div>' +
        '<div class="gh-ti"><div class="ic">💬</div><div class="t">專人客服</div><div class="d">LINE 即時回覆<br>下單詢問都方便</div></div>' +
      '</div>' +
    '</section>' +

    '<section class="gh-band">' +
      '<p class="t">日本精選・每日上新<br>手刀選購不錯過 🛒</p>' +
      '<a class="gh-cta buy" href="' + SHOP + '">立即選購 →</a>' +
    '</section>' +

    '<section class="gh-sec gh-line">' +
      '<h2 class="gh-h2"><span class="en">STAY CONNECTED</span>加 LINE・第一手看新品</h2>' +
      '<p class="gh-linedesc">新品到貨第一時間通知，也能直接在 LINE 下單詢問</p>' +
      '<div class="gh-qrs">' +
        '<div class="gh-qr"><img src="' + QR_LINE + '" alt="LINE QR"><div class="lb"><b>LINE</b><br>@562spzag</div></div>' +
        '<div class="gh-qr"><img src="' + QR_WECHAT + '" alt="WeChat QR"><div class="lb">微信<br>james3338</div></div>' +
      '</div>' +
    '</section>' +

    '<section id="gh-foot">' +
      '<div><b>營業時間</b>　週一～週五 09:00–18:00（六日及例假休）</div>' +
      '<div>回訊息時間　每天 12:00–22:00</div>' +
    '</section>';
  }

  function buildLanding() {
    var mw = document.getElementById('main_width');
    if (!mw || document.getElementById('grand-landing')) return;
    mw.style.setProperty('display', 'none', 'important');
    var wrap = document.createElement('div');
    wrap.id = 'grand-landing';
    wrap.innerHTML = landingHTML();
    mw.parentNode.insertBefore(wrap, mw);
    // 常駐選購鈕
    if (!document.getElementById('gh-fab')) {
      var fab = document.createElement('a');
      fab.id = 'gh-fab'; fab.href = '/product'; fab.textContent = '🛒 立即選購';
      document.body.appendChild(fab);
    }
  }

  function buildFab() {
    if (document.getElementById('grand-fab')) return;
    var fab = document.createElement('a');
    fab.id = 'grand-fab';
    fab.href = STORE;
    fab.innerHTML = '🛒 立即逛商品';
    document.body.appendChild(fab);
  }

  function buildMemberPanel() {
    if (document.getElementById('grand-member-panel')) return;
    var panel = document.createElement('div');
    panel.id = 'grand-member-panel';
    panel.innerHTML =
      '<div id="gmp-links">' +
        '<a class="gm-primary" href="' + STORE + '">🛒 逛商品目錄</a>' +
        '<a class="gm-secondary" href="' + MEMBER + '">👤 會員中心</a>' +
        '<a class="gm-secondary" href="' + ORDER + '">🧾 我的訂單</a>' +
      '</div>' +
      '<button id="gmp-toggle" type="button" title="選單" aria-label="選單" aria-expanded="false">☰</button>';
    document.body.appendChild(panel);
    var toggle = panel.querySelector('#gmp-toggle');
    function setOpen(open) {
      panel.classList.toggle('gmp-open', open);
      toggle.textContent = open ? '✕' : '☰';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!panel.classList.contains('gmp-open'));
    });
    // 點畫面別處就收起（連結本身會導頁，不需另外處理）
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('gmp-open') && !panel.contains(e.target)) setOpen(false);
    });
  }

  // 把原生登入框 #div_login 搬出來置中顯示
  function showBossBox(d) {
    var wrap = document.getElementById('grand-login-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'grand-login-wrap';
      document.body.appendChild(wrap);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.classList.add('hide'); });
    }
    wrap.classList.remove('hide');
    wrap.appendChild(d);
    d.style.setProperty('display', 'block', 'important');
    var pw = d.querySelector('#pwboss');
    if (pw) setTimeout(function () { try { pw.focus(); } catch (e) {} }, 60);
  }
  // 切到電腦版（手機版才有登入框與 boss_login）
  function switchToPc() {
    if (typeof chg_device === 'function') {
      try { sessionStorage.setItem('grand_open_admin', '1'); } catch (e) {}
      chg_device('pc');
      return true;
    }
    return false;
  }
  function setAdminText(t) {
    var a = document.getElementById('grand-admin');
    if (a) a.textContent = t;
  }
  function openAdmin() {
    var d = document.getElementById('div_login');
    if (d) { showBossBox(d); return; }
    // 窄版(手機)且無登入框 → 直接切電腦版（boss 登入是桌機限定）
    if (window.innerWidth < 700) {
      if (!switchToPc()) alert('店長登入需電腦版。請在瀏覽器選「要求電腦版網站」後再點・管理登入。');
      return;
    }
    // 桌機：登入框是頁面較晚才載入的，輪詢等它出現（最多 ~5 秒），避免一點就誤判
    setAdminText('開啟中…');
    var tries = 0;
    (function wait() {
      var el = document.getElementById('div_login');
      if (el) { setAdminText('・管理'); showBossBox(el); return; }
      if (tries++ < 20) { setTimeout(wait, 250); return; }
      setAdminText('・管理');
      if (!switchToPc()) alert('登入框載入失敗，請重新整理頁面再試。');
    })();
  }

  function buildAdminEntry() {
    if (document.getElementById('grand-admin')) return;
    var a = document.createElement('div');
    a.id = 'grand-admin';
    a.textContent = '・管理';
    a.title = '網站管理登入';
    a.addEventListener('click', openAdmin);
    document.body.appendChild(a);
  }

  function fixCart() {
    var hideOnList = isProductListPage();
    // 商品列表頁：用 CSS 永久壓制原生「結帳 共X件」浮框 + #chkout_hint，避免它後注入或自亮。
    if (hideOnList && !document.getElementById('gp-hide-chkout')) {
      var st = document.createElement('style'); st.id = 'gp-hide-chkout';
      st.textContent = '#chkout_hint,#chkout_hint *{display:none!important;visibility:hidden!important}';
      document.head.appendChild(st);
    }
    function processOne(e) {
      try {
        if (getComputedStyle(e).position !== 'fixed') return;
        if (!/結帳/.test(e.textContent || '')) return;
        if (e.offsetHeight > 160 || e.offsetWidth > 260) return;
        if (e.id === 'gp-bar') return;
        if (hideOnList) {
          e.style.setProperty('display', 'none', 'important');
          e.style.setProperty('visibility', 'hidden', 'important');
        } else {
          e.style.setProperty('top', '6px', 'important');
          e.style.setProperty('right', '8px', 'important');
          e.style.setProperty('z-index', '50', 'important');
        }
      } catch (er) {}
    }
    function sweep() { var ns = document.querySelectorAll('div,span,a'); for (var i = 0; i < ns.length; i++) processOne(ns[i]); }
    sweep();
    if (hideOnList) {
      // 它可能晚注入或自顯，持續監看；穩定後也加保險每 2 秒掃一次。
      try { new MutationObserver(sweep).observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] }); } catch (er) {}
      setInterval(sweep, 2000);
    }
  }

  /* 會員登入體驗：讓瀏覽器內建密碼管家能記住、並預設勾「記住我」自動登入。
     安全做法——不在前端儲存任何密碼，只設定 autocomplete 提示 + 勾選平台自身的記住選項。
     不動 #pwboss（管理員密碼，不主動記憶）。 */
  function enhanceMemberLogin() {
    var pws = document.querySelectorAll('input[type=password]');
    for (var i = 0; i < pws.length; i++) {
      var pw = pws[i];
      if (pw.id === 'pwboss') continue;
      pw.setAttribute('autocomplete', 'current-password');
      var form = pw.form;
      if (form) {
        var em = form.querySelector('input[type=email],input[type=text]:not([type=hidden])');
        if (em) em.setAttribute('autocomplete', 'username');
        var cbs = form.querySelectorAll('input[type=checkbox]');
        for (var j = 0; j < cbs.length; j++) {
          var lbl = (cbs[j].parentElement ? cbs[j].parentElement.textContent : '') || '';
          if (/記住|記得|保持|自動登入|remember|keep/i.test(lbl)) cbs[j].checked = true;
        }
      }
    }
  }

  /* 店長(boss)登入偵測：店長工具列含「購物車設定/批次編輯商品/訂單管理」等只有店長看得到的項目。 */
  function isBoss() {
    try {
      var t = document.body ? document.body.innerText : '';
      return /購物車設定|批次編輯商品|店長工具|商品管理/.test(t);
    } catch (e) { return false; }
  }
  /* 店長登入後：皮膚整個讓位，還原成舊系統頁面，讓店長工具列可立即管理。 */
  function bossStepAside() {
    ['grand-skin-css', 'grand-landing', 'grand-fab', 'grand-member-panel', 'grand-admin', 'grand-login-wrap'].forEach(function (id) {
      var e = document.getElementById(id); if (e) e.remove();
    });
    var mw = document.getElementById('main_width'); if (mw) mw.style.removeProperty('display');
  }

  /* ===== 商品列表頁：Amazon JP 風格漂亮格 + 直接選購（接官網原生購物車） ===== */
  function isProductListPage() {
    var p = location.pathname;
    if (/\/product\/p\d+/.test(p)) return false;  // 排除單一商品內頁
    // 一般分類：/product...；虛擬分頁：/home/{vid}（爆款下單區等聚合頁）
    if (/\/product(\/|$)/.test(p)) return true;
    if (/^\/home\/[\w-]+/.test(p)) return true;
    return false;
  }
  function gpEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function gpDiagEnabled() {
    try { return /[?&]gpdebug=1/.test(location.search) || localStorage.getItem('grand_search_debug') === '1'; } catch (_) { return /[?&]gpdebug=1/.test(location.search); }
  }
  function gpDiag(tag, data) {
    if (!gpDiagEnabled() || !window.console || !console.log) return;
    try { console.log('[grand-search]', tag, data || ''); } catch (_) {}
  }
  // 簡體→繁體常用字對照（粗略表，覆蓋日常/食品/雜貨高頻字，非完整萬字轉換；2026-06-26 James 核定加入）
  // 目的：客人用簡體輸入法打字（如「酱油」）也能搜到繁體商品名（「醬油」）。
  var GP_S2T = {"酱":"醬","面":"麵","萝":"蘿","卜":"蔔","蒜":"蒜","姜":"薑","鸡":"雞","鸭":"鴨","鱼":"魚","虾":"蝦","贝":"貝","蟹":"蟹","肉":"肉","蛋":"蛋","奶":"奶","糖":"糖","盐":"鹽","醋":"醋","辣":"辣","甜":"甜","咸":"鹹","酸":"酸","苦":"苦","饭":"飯","粥":"粥","汤":"湯","饼":"餅","面包":"麵包","蛋糕":"蛋糕","饺":"餃","馄":"餛","饨":"飩","面条":"麵條","拉面":"拉麵","乌冬":"烏冬","荞":"蕎","麦":"麥","谷":"穀","豆":"豆","腐":"腐","干":"乾","果":"果","蔬":"蔬","菜":"菜","葱":"蔥","韭":"韭","芹":"芹","椒":"椒","姜":"薑","葡":"葡","萄":"萄","苹":"蘋","梨":"梨","桃":"桃","杏":"杏","枣":"棗","莲":"蓮","藕":"藕","笋":"筍","菇":"菇","菌":"菌","茸":"茸","酒":"酒","茶":"茶","咖":"咖","啡":"啡","奶茶":"奶茶","巧克力":"巧克力","饮":"飲","料":"料","乳":"乳","酪":"酪","酥":"酥","脂":"脂","油":"油","酱油":"醬油","调":"調","味":"味","料理":"料理","烧":"燒","烤":"烤","炸":"炸","煮":"煮","蒸":"蒸","炒":"炒","卤":"滷","渍":"漬","腌":"醃","熏":"燻","干货":"乾貨","零食":"零食","点心":"點心","糕":"糕","饼干":"餅乾","薯":"薯","片":"片","条":"條","丝":"絲","块":"塊","粒":"粒","包":"包","盒":"盒","罐":"罐","瓶":"瓶","袋":"袋","箱":"箱","组":"組","套":"套","件":"件","个":"個","只":"隻","双":"雙","对":"對","张":"張","台":"台","机":"機","器":"器","具":"具","品":"品","质":"質","量":"量","价":"價","钱":"錢","货":"貨","购":"購","买":"買","卖":"賣","销":"銷","售":"售","订":"訂","单":"單","号":"號","码":"碼","数":"數","计":"計","算":"算","汇":"匯","换":"換","兑":"兌","限":"限","定":"定","专":"專","属":"屬","区":"區","类":"類","种":"種","样":"樣","式":"式","型":"型","号":"號","款":"款","系":"系","列":"列","组合":"組合","装":"裝","包装":"包裝","内":"內","容":"容","净":"淨","重":"重","量":"量","规":"規","格":"格","标":"標","签":"籤","识":"識","图":"圖","片":"片","颜":"顏","色":"色","红":"紅","黄":"黃","绿":"綠","蓝":"藍","紫":"紫","黑":"黑","白":"白","灰":"灰","粉":"粉","橙":"橙","银":"銀","金":"金","铜":"銅","铁":"鐵","钢":"鋼","塑":"塑","胶":"膠","纸":"紙","布":"布","线":"線","绳":"繩","带":"帶","扣":"扣","钮":"鈕","盖":"蓋","壳":"殼","盘":"盤","碗":"碗","杯":"杯","碟":"碟","桶":"桶","篮":"籃","袜":"襪","裤":"褲","衫":"衫","裙":"裙","鞋":"鞋","帽":"帽","巾":"巾","枕":"枕","垫":"墊","毯":"毯","被":"被","褥":"褥","柜":"櫃","架":"架","桌":"桌","椅":"椅","灯":"燈","钟":"鐘","表":"表","镜":"鏡","梳":"梳","刷":"刷","牙":"牙","洁":"潔","净":"淨","洗":"洗","发":"髮","肤":"膚","妆":"妝","美":"美","容":"容","护":"護","理":"理","养":"養","疗":"療","药":"藥","医":"醫","诊":"診","检":"檢","验":"驗","测":"測","查":"查","验证":"驗證","证":"證","卡":"卡","账":"帳","户":"戶","会":"會","员":"員","积":"積","换":"換","赠":"贈","礓":"獎","奖":"獎","励":"勵","优":"優","惠":"惠","折":"折","扣":"扣","满":"滿","送":"送","赞":"讚","评":"評","论":"論","谈":"談","讨":"討","询":"詢","询问":"詢問","问":"問","题":"題","答":"答","复":"覆","应":"應","该":"該","须":"須","须要":"須要","需":"需","务":"務","务必":"務必","必":"必","须知":"須知","注":"注","释":"釋","说":"說","明":"明","细":"細","详":"詳","简":"簡","略":"略","总":"總","结":"結","汇总":"匯總","统":"統","计":"計","数据":"數據","资":"資","讯":"訊","信":"信","息":"息","网":"網","络":"絡","络":"絡","线":"線","连":"連","结":"結","续":"續","断":"斷","续":"續"};
  function gpS2T(s) { return String(s || '').replace(/[一-鿿]/g, function (c) { return GP_S2T[c] || c; }); }
  var GP_J2T = {"塩":"鹽","醤":"醬","麺":"麵","缶":"罐","薮":"藪","舗":"舖","硏":"研","舘":"館","戸":"戶","髪":"髮","剤":"劑","鹼":"鹼"};
  function gpJ2T(s) { return String(s || '').replace(/[一-鿿]/g, function (c) { return GP_J2T[c] || c; }); }
  function gpCompact(s) { return String(s || '').replace(/[\s\u3000\-‐‑‒–—―ーｰ／/・･.,，、:：;；'’"“”()（）\[\]【】{}<>＜＞!！?？+＋*&％%#＃@＠=＝~～|｜]+/g, ''); }
  function gpNorm(s) {
    var v = String(s || '');
    try { v = v.normalize('NFKC'); } catch (_) {}
    v = v.toLowerCase();
    v = gpJ2T(v);
    v = gpS2T(v);
    return v.replace(/\s+/g, ' ').trim();
  }
  // 中英品牌/通路同義詞（同組內任一字串視為等價，2026-06-26 James 核定加入）
  var GP_SYN = [["好市多","costco"],["7-11","7 eleven","7-eleven","seven eleven","711","小七"],["全家","family mart","familymart"],["萊爾富","hi-life","hilife"],["lawson","ローソン"],["迪士尼","disney"],["麵包超人","anpanman"],["寶可夢","pokemon","pokémon"],["三麗鷗","sanrio"],["哆啦a夢","哆啦a梦","doraemon","小叮噹"],["凱蒂貓","kitty","hello kitty"],["美樂蒂","my melody"],["大耳狗","cinnamoroll"],["蠟筆小新","crayon shin-chan"],["減鹽","減塩"],["醬油","醤油","しょうゆ","shoyu","soy sauce"],["昆布","こんぶ","コンブ","kombu","海帶"],["毛巾","タオル","towel"],["洗髮","洗髮精","シャンプー","shampoo"],["沐浴乳","沐浴露","ボディソープ","body soap","body wash"],["保溫瓶","水筒","thermos"],["牙膏","歯磨き","歯みがき","toothpaste"],["濕紙巾","濕巾","ウェットティッシュ","wet tissue","wipes"],["尿布","紙尿褲","おむつ","オムツ","diaper"],["嬰兒","寶寶","ベビー","baby"],["巧克力","チョコ","チョコレート","chocolate"],["餅乾","クッキー","ビスケット","cookie","biscuit"],["拉麵","ラーメン","ramen"],["咖哩","カレー","curry"],["芝麻","ごま","胡麻","sesame"],["蜂蜜","はちみつ","ハチミツ","honey"]];
  function gpSynMatch(tokenNorm, hayNorm) {
    var tokenCompact = gpCompact(tokenNorm);
    var hayCompact = gpCompact(hayNorm);
    if (hayNorm.indexOf(tokenNorm) >= 0) return true;
    if (tokenCompact && hayCompact.indexOf(tokenCompact) >= 0) return true;
    for (var i = 0; i < GP_SYN.length; i++) {
      var g = GP_SYN[i];
      var hit = false;
      for (var k = 0; k < g.length; k++) {
        var norm = gpNorm(g[k]);
        if (norm === tokenNorm || gpCompact(norm) === tokenCompact) { hit = true; break; }
      }
      if (!hit) continue;
      for (var j = 0; j < g.length; j++) {
        var altNorm = gpNorm(g[j]);
        var altCompact = gpCompact(altNorm);
        if (hayNorm.indexOf(altNorm) >= 0) return true;
        if (altCompact && hayCompact.indexOf(altCompact) >= 0) return true;
      }
    }
    return false;
  }
  /* 分類樹（主分類 i=id n=名 s=[次分類id,名,件數]）。topcls 導向 /product/{主}/{次}。 */
  var GCATS=[{"i":"681206","n":"迪士尼","s":[["1541427","11/10新品-米奇雪精靈系列",55],["1541022","11/4新品-冬季系列",41],["1530358","8/28新品-達菲鳥舞落葉系列",38],["1523064","7/3新品-達菲甜甜圈系列",24],["1518357","6/5新品",35],["1518356","6/3新品",12],["1518355","達菲20週年系列",57],["1519704","其他",1187]]},{"i":"653720","n":"日本好市多","s":[["1364630","藥品/保健類",304],["1364631","零食類",374],["1364632","食品/酒類",427],["1364633","生活用品類",510],["1364634","衣著類",86],["1364635","美妝用品類",113],["1364636","文具類",34],["1364637","沐浴類",57]]},{"i":"654002","n":"便利商店","s":[["1365721","7-11",772],["1365722","family mart",176],["1365723","lawson",35]]},{"i":"653722","n":"量販店","s":[["1364642","零食類",915],["1364643","調味料",99],["1364644","糖果/巧克力",226],["1364645","其他零嘴小吃",213],["1402772","酒類",2]]},{"i":"653718","n":"MDM批發","s":[["1536504","DHC保健食品",5],["1450733","調味料",6],["1579264","清潔用品",18],["1450734","防蚊防蟲",16],["1450730","食品零食",222],["1450731","美妝・美妝小物",53],["1450729","入浴球",9],["1463220","瑪利歐系列",19],["1464923","OK繃系列",4],["1464918","三麗鷗系列",27],["1464921","寶可夢系列",3],["1463222","吉伊卡哇系列",60],["1463225","星之卡比系列",0],["1464919","森林家族系列",0],["1463226","トミカ玩具車",0],["1463227","麵包超人系列",29],["1463224","盒玩",0],["1450732","其它",182]]},{"i":"653726","n":"日本藥妝","s":[["1364650","日本處方簽專區",53],["1364651","藥品類",229],["1528345","Atomy",14]]},{"i":"713983","n":"茅乃舍","s":[]},{"i":"654004","n":"百貨禮盒","s":[["1375358","小倉山莊",33],["1559106","GRAMERCY NEWYORK",9],["1439404","GOD BLESS BUTTER 神之手",3],["1415451","GALLETE au BEURRE",17],["1415450","NY紐約起司蛋捲",8],["1375359","Tulip Rose",10],["1376695","YOKU MOKU",37],["1375360","Audrey 花束餅乾",19],["1376693","Sugar Butter Tree",15],["1376694","鎌倉五郎(半月)",4],["1376696","GATEAU FESTA HARADA",9],["1376690","東京牛奶起司工廠 Tokyo Milk cheese factory",7],["1415453","AND THE FRIET薯條餅乾",13],["1375362","上野風月堂/東京風月堂/神戶風月堂",42],["1375363","桂新堂",9],["1376847","福砂屋",7],["1394180","東京芭娜娜/迪士尼聯名",28],["1428921","FRANCAJS",7],["1375361","其他品牌",216],["1376697","名古屋蝦餅",3],["1439407","Mary's 巧克力",13],["1439411","Number sugar",5],["1439412","一創堂",6],["1439413","Sable Michelle 周遊世界餅乾罐",25],["1439414","銀座菊廼舎",4],["1439415","銀座西",5],["1439416","東京巧克力工廠",4],["1439450","Press Butter Sand",13],["1439452","PARIS BUTTER CHOCOLAT",7],["1439453","神戶布丁",4],["1439454","BENIYA 松鼠核桃",2],["1439457","CoroCoro waffle cube",4],["1439458","Cream cheese cake",3],["1439487","TOKYO ひよこ",2],["1439488","captain sweets burger",13],["1439495","Tokyo Corne Fleuri玫瑰花巧克力",2],["1439496","Sabrina小花酥餅",16],["1439503","BRULEE MERIZE布蕾",7],["1459558","BUTTER STATE's",10],["1459559","Apple & Butter",3],["1459562","喫茶店",8],["1459564","calbee",23],["1552628","TOKYO RUSK",8],["1552656","Colombin",4],["1571623","RAMEN CLUB 拉麵餅乾",6]]},{"i":"684454","n":"台北現貨","s":[]}];
  // 多關鍵字過濾狀態：null = 不過濾；array = [token1, token2, ...]（全部 lowercase，AND 匹配）
  var gpFilter = null;
  var gpRawTokens = [];
  var gpAllItems = [];
  var gpSearchBusy = false;
  var gpSearchComplete = true;
  var gpSearchStatus = '';
  var gpSearchScopeNorm = '';
  function gpScopeText() {
    var parts = [];
    var label = gpCurCatLabel();
    if (label) parts.push(label);
    try {
      var av = gpActiveVirtual();
      if (av) {
        var vc = (gpReadLiveCats().virtual || []).filter(function (v) { return v.href === av; })[0];
        if (vc && vc.name) parts.push(vc.name);
      }
    } catch (_) {}
    return parts.join(' ');
  }
  function gpTokenize(v) {
    var seen = {};
    return (v || '').trim().split(/[\s　]+/).filter(Boolean).map(function (t) { return gpNorm(t); }).filter(function (t) {
      if (!t || seen[t]) return false;
      seen[t] = 1;
      return true;
    });
  }
  function gpRawTokenize(v) {
    var seen = {};
    return (v || '').trim().split(/[\s　]+/).filter(Boolean).filter(function (t) {
      if (seen[t]) return false; seen[t] = 1; return true;
    });
  }
  function gpQueryVariants(raw) {
    var out = [], seen = {};
    function add(v) { v = String(v || '').trim(); if (v && !seen[v]) { seen[v] = 1; out.push(v); } }
    add(raw); add(gpNorm(raw));
    var nr = gpNorm(raw), cr = gpCompact(nr);
    for (var i = 0; i < GP_SYN.length; i++) {
      var hit = GP_SYN[i].some(function (v) { var n = gpNorm(v); return n === nr || gpCompact(n) === cr; });
      if (hit) GP_SYN[i].forEach(add);
    }
    return out;
  }
  function gpItemHaystack(p) {
    return gpNorm([
      p.name || '',
      p.searchText || '',
      p.brief || '',
      p.aliases || '',
      gpSearchScopeNorm || ''
    ].join(' '));
  }
  function gpApplyFilter(items) {
    if (!gpFilter || !gpFilter.length) return items;
    return items.filter(function (p) {
      var hay = gpItemHaystack(p);
      return gpFilter.every(function (t) { return gpSynMatch(t, hay); });
    });
  }
  // 使用者「目前停在哪個虛擬分頁」的記號（點爆款時寫入，點正規分類時清除）。
  // 因為 /home/{id} 爆款頁落地後網址常變成來源分類(超商)的 /product 頁，
  // 單看網址會誤把來源分類標成選中 → 用這旗標還原「我在爆款」的狀態。
  function gpActiveVirtual() {
    try { return sessionStorage.getItem('grand_virtual_active') || ''; } catch (_) { return ''; }
  }
  function gpCurCatLabel() {
    // 若停在虛擬分頁 → 顯示虛擬分頁名（搜尋提示用）
    var av = gpActiveVirtual();
    if (av) {
      var vc = (gpReadLiveCats().virtual || []).filter(function (v) { return v.href === av; })[0];
      if (vc) return vc.name;
    }
    // 當前分類顯示名（給搜尋提示用）
    var m = location.pathname.match(/\/product\/(\d+)(?:\/(\d+))?/);
    if (!m) return '';
    var live = gpReadLiveCats();
    var mainId = m[1], subId = m[2] || '';
    var mainName = '', subName = '';
    var lm = live.mains.filter(function (x) { return x.id === mainId; })[0];
    if (lm) mainName = lm.name;
    else { var gc = GCATS.filter(function (c) { return c.i === mainId; })[0]; if (gc) mainName = gc.n; }
    if (subId) {
      var ls = live.subs.filter(function (x) { return x.id === subId; })[0];
      if (ls) subName = ls.name;
    }
    return gpCleanCat(mainId, mainName, false) + (subName ? ' ／ ' + gpCleanCat(subId, subName, true) : '');
  }
  function gpSearchBar() {
    var gpqM = location.search.match(/[?&]gpq=([^&]*)/);
    var kwM  = location.search.match(/[?&]kw=([^&]*)/);
    var cur  = gpqM ? decodeURIComponent(gpqM[1].replace(/\+/g, ' ')) : (kwM ? decodeURIComponent(kwM[1].replace(/\+/g, ' ')) : '');
    var catLabel = gpCurCatLabel();
    var ph = catLabel ? ('在「' + catLabel + '」內搜尋，可空格分多個關鍵字…') : '搜尋商品名稱（可空格分多個關鍵字）…';
    var tip = '';
    if (cur || gpFilter) {
      var shown = cur || (gpFilter ? gpFilter.join(' ') : '');
      tip = '<div class="gp-kw-tip">' + (catLabel ? '在「' + gpEsc(catLabel) + '」內搜尋「' : '搜尋「') + gpEsc(shown) + '」的結果</div>';
    }
    return '<div class="gp-search"><i class="gps-ic">🔍</i><input id="gp-kw" type="search" inputmode="search" placeholder="' + gpEsc(ph) + '" value="' + gpEsc(cur || (gpFilter ? gpFilter.join(' ') : '')) + '" autocomplete="off"><button id="gp-kw-go" type="button">搜尋</button>' + ((cur || gpFilter) ? '<a class="gp-kw-clear" href="javascript:void(0)" id="gp-kw-clear-btn">✕</a>' : '') + '</div>' + tip;
  }
  function gpDoSearch() {
    var inp = document.getElementById('gp-kw'); if (!inp) return;
    var v = (inp.value || '').trim();
    var m = location.pathname.match(/\/product\/(\d+)(?:\/(\d+))?/);
    var inCat = !!m;
    if (!v) {
      // 清空 → 重設過濾，回到當前分類首頁（或全部商品）
      gpFilter = null;
      if (location.search) location.href = inCat ? location.pathname : '/product';
      else { var items = gatherProducts(); renderPrettyGrid(items); refreshSearchBar(); }
      return;
    }
    gpRawTokens = gpRawTokenize(v);
    gpFilter = gpTokenize(v);
    var firstKw = gpRawTokens[0] || v;
    var gpqParam = gpFilter.length > 1 ? ('&gpq=' + encodeURIComponent(v)) : '';
    if (inCat) {
      // 分類內 → 用 kwpcls=y 搜該分類全部商品（不只當頁 40 筆）
      // 只傳第一個關鍵字給 Shop2000（空格會被當片語回 0 件），多關鍵字靠 gpq= 客戶端 AND 過濾
      location.href = location.pathname + '?kw=' + encodeURIComponent(firstKw) + '&kwpcls=y' + gpqParam;
    } else {
      // 全站搜尋
      location.href = '/product?kw=' + encodeURIComponent(firstKw) + gpqParam;
    }
  }
  function refreshSearchBar() {
    var oldBar = document.querySelector('#gp-wrap .gp-search'); if (!oldBar) return;
    var tmp = document.createElement('div'); tmp.innerHTML = gpSearchBar();
    var newBar = tmp.querySelector('.gp-search'); if (newBar) oldBar.replaceWith(newBar);
    var oldTip = document.querySelector('#gp-wrap .gp-kw-tip');
    if (oldTip) oldTip.remove();
    var newTip = tmp.querySelector('.gp-kw-tip');
    if (newTip) document.querySelector('#gp-wrap .gp-search').after(newTip);
  }
  // 漂亮名稱對照(從 GCATS 取已知主/次分類的乾淨名)；新分類沒對照就清理原始名
  var GCAT_NAME = {}, GSUB_NAME = {};
  (function () {
    for (var i = 0; i < GCATS.length; i++) {
      GCAT_NAME[GCATS[i].i] = GCATS[i].n;
      for (var j = 0; j < GCATS[i].s.length; j++) GSUB_NAME[GCATS[i].s[j][0]] = GCATS[i].s[j][1];
    }
  })();
  function gpCleanCat(id, raw, isSub) {
    // James 規則：皮膚目錄名稱必須跟系統本頁一致——只去掉尾端商品計數（…2016/...1010），其餘原樣。
    var n = (raw || '').replace(/[\.．·・…]{2,}\s*\d+\s*$/, '').trim();
    return n || '分類';
  }
  // 即時讀官網現有分類選單(藏在頁面裡的 topcls)；後台上/下架→這裡自動同步
  // 同時記錄每個分類（含只出現在 sub 的父分類）第一次出現的順序，供排序用
  // 額外讀「虛擬分頁」：左側 sidebar 內非 topcls、卻指向商品清單的 a（例：爆款下單區🔥）
  function gpReadLiveCats(rootDoc) {
    rootDoc = rootDoc || document;
    var mains = [], mseen = {}, subs = [], sseen = {};
    var parentSeq = {}, seqIdx = 0; // 共享計數：sidebar 內所有「分類項目」依 DOM 順序遞增（含虛擬分頁）
    var virtual = [], vseen = {};
    // 一次掃描所有有 onclick 的元素，按 DOM 順序處理（讓虛擬分頁與主分類共享 seq，可一起排序）
    var els = rootDoc.querySelectorAll('[onclick]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var oc = el.getAttribute('onclick') || '';
      // ① topcls 主/次分類
      var tc = oc.match(/topcls\(['"](\d+)['"]\s*,\s*['"]([^'"]*)['"]\)/);
      if (tc) {
        var main = tc[1], sub = tc[2], name = (el.innerText || el.textContent || '').trim();
        if (parentSeq[main] === undefined) parentSeq[main] = seqIdx++;
        if (sub === '' || sub === 'all') { if (!mseen[main]) { mseen[main] = 1; mains.push({ id: main, name: name }); } }
        else { if (!sseen[sub]) { sseen[sub] = 1; subs.push({ id: sub, main: main, name: name }); } }
        continue;
      }
      // ② 虛擬分頁：<div class="pcls1/2/3" onclick="show_saving();location.href='/home/{vid}'">
      var cls = el.className || '';
      if (typeof cls === 'string' && /\bpcls[123]\b/.test(cls)) {
        var pLm = oc.match(/location(?:\.href)?\s*=\s*['"](\/home\/[\w\-]+)['"]/);
        if (!pLm) continue;
        var pHref = pLm[1];
        if (vseen[pHref]) continue;
        // 取直接子文字節點，避免把子分類串接進來
        var nm = '';
        for (var c = 0; c < el.childNodes.length; c++) {
          var ch = el.childNodes[c];
          if (ch.nodeType === 3) { var t = (ch.nodeValue || '').trim(); if (t) { nm = t; break; } }
        }
        if (!nm) {
          var fec = el.firstElementChild;
          if (fec) nm = (fec.innerText || fec.textContent || '').trim();
        }
        nm = nm.replace(/[\.．·・…]{2,}\s*\d+\s*$/, '').trim();
        if (!nm || nm.length < 2) continue;
        vseen[pHref] = 1;
        virtual.push({ href: pHref, name: nm, onclick: oc, seq: seqIdx++ });
      }
    }
    // 跨頁快取：虛擬分頁頁(/home/{id})的 sidebar 結構不同，常讀不到 .pcls1 → 按鍵會消失讓人恐慌。
    // 讀到就寫快取；這次讀不到就用上次快取還原，保證分類列按鍵跨頁穩定不閃失。
    try {
      if (virtual.length) {
        sessionStorage.setItem('grand_virtual_cats', JSON.stringify(virtual));
      } else {
        var cached = sessionStorage.getItem('grand_virtual_cats');
        if (cached) virtual = JSON.parse(cached);
      }
    } catch (_) {}
    try { if (virtual.length) console.log('[grand-skin] 虛擬分頁:', virtual); } catch (_) {}
    return { mains: mains, subs: subs, seq: parentSeq, virtual: virtual };
  }

  function gpLiveMainCount(live) {
    return Object.keys((live && live.seq) || {}).length;
  }

  function gpResolveLiveCats() {
    var live = gpReadLiveCats(document);
    // 會員可能依權限只看到 1～3 個分類；只要伺服器有回傳，就必須視為完整清單。
    if (gpLiveMainCount(live) > 0) return Promise.resolve(live);
    // 某些商品/虛擬分類頁沒有完整 sidebar；用同一會員 cookie 唯讀抓 /product 補齊。
    return fetch('/product', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('category fetch ' + r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var fetched = gpReadLiveCats(doc);
        return gpLiveMainCount(fetched) > 0 ? fetched : live;
      })
      .catch(function () { return live; });
  }

  function gpCatNav(liveOverride) {
    var m = location.pathname.match(/\/product\/(\d+)(?:\/(\d+))?/);
    var curMain = m ? m[1] : '', curSub = (m && m[2]) ? m[2] : '';
    var live = liveOverride || gpReadLiveCats(document);
    // === 主分類清單以「系統即時選單」為準：系統移除的分類，皮也跟著消失（不再寫死全套 GCATS）===
    // live.seq 含所有出現在 DOM 的主分類 id（含只透過子分類出現的父分類）。
    var liveMainNames = {};
    live.mains.forEach(function (lm) { liveMainNames[lm.id] = lm.name; });
    var liveIds = Object.keys(live.seq);
    var authoritative = liveIds.length > 0; // 會員可能合法地只看到 1～3 類，不能再用「至少 4 類」判斷
    var mainSrc; // [{id,name,seq}]
    if (authoritative) {
      mainSrc = liveIds.map(function (id) {
        return { id: id, name: liveMainNames[id] || GCAT_NAME[id] || id, seq: live.seq[id] };
      });
      try { sessionStorage.setItem('grand_main_cats', JSON.stringify(mainSrc)); } catch (_) {}
    } else {
      var cachedM = null;
      try { cachedM = JSON.parse(sessionStorage.getItem('grand_main_cats') || 'null'); } catch (_) {}
      // 登入切換時快取會先清除；沒有本會員即時/快取資料時只顯示「全部」，不可拿共用 GCATS 冒充。
      mainSrc = cachedM || [];
    }
    var items = [];
    mainSrc.forEach(function (mc) { items.push({ kind: 'main', id: mc.id, name: mc.name, mseq: mc.seq }); });
    live.virtual.forEach(function (v, vi) { items.push({ kind: 'virtual', href: v.href, name: v.name, onclick: v.onclick, vIndex: vi }); });
    // 虛擬分頁(爆款等)在系統 sidebar 永遠在最頂 → 強制排最前（負 key），主分類照 DOM seq 排
    items.sort(function (a, b) {
      var sa = (a.kind === 'virtual') ? (-1000 + a.vIndex) : a.mseq;
      var sb = (b.kind === 'virtual') ? (-1000 + b.vIndex) : b.mseq;
      return sa - sb;
    });
    var curPath = location.pathname + location.search;
    // 是否停在某個虛擬分頁：URL 直接是 /home/，或 sessionStorage 旗標記著（爆款頁落地變成來源分類 URL 時靠它）
    var activeVirtual = gpActiveVirtual();
    var onVirtual = false;
    for (var vi = 0; vi < items.length; vi++) {
      if (items[vi].kind === 'virtual') {
        var vh0 = items[vi].href;
        if (curPath === vh0 || (curPath.indexOf(vh0) === 0 && vh0.length > 8) || activeVirtual === vh0) { onVirtual = true; break; }
      }
    }
    // 停在虛擬分頁時，「全部」與主分類都不標選中（避免來源分類被誤標），只標亮該虛擬分頁
    var mr = '<a class="gc-m' + ((!curMain && !onVirtual) ? ' on' : '') + '" href="/product" onclick="try{sessionStorage.removeItem(\'grand_virtual_active\')}catch(e){}">全部</a>';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'virtual') {
        var isOn = onVirtual && ((curPath === it.href) || (curPath.indexOf(it.href) === 0 && it.href.length > 8) || activeVirtual === it.href);
        var voc = it.onclick || '';
        // 點虛擬分頁 → 先記旗標（落地後即使網址變成來源分類也能還原標亮），再跑原 onclick 導頁
        var setFlag = "try{sessionStorage.setItem('grand_virtual_active','" + it.href + "')}catch(e){}";
        mr += '<a class="gc-m gc-virtual' + (isOn ? ' on' : '') + '" href="' + gpEsc(it.href) + '"' +
              ' onclick="' + gpEsc(setFlag + ';' + (voc || ("location.href='" + it.href + "'")) + ';return false;') + '">' + gpEsc(it.name) + '</a>';
      } else {
        // 點正規分類 → 清除虛擬旗標，讓導頁正常進行
        mr += '<a class="gc-m' + ((it.id === curMain && !onVirtual) ? ' on' : '') + '" href="/product/' + it.id + '" onclick="try{sessionStorage.removeItem(\'grand_virtual_active\')}catch(e){}">' + gpEsc(gpCleanCat(it.id, it.name, false)) + '</a>';
      }
    }
    // 次分類：目前主分類的子分類，優先即時讀，後備 GCATS（停在虛擬分頁時不顯示來源分類的次分類）
    var sr = '';
    if (curMain && !onVirtual) {
      var subList = live.subs.filter(function (s) { return s.main === curMain; });
      if (!subList.length) {
        var gc = GCATS.filter(function (c) { return c.i === curMain; })[0];
        if (gc) subList = gc.s.map(function (s) { return { id: s[0], main: curMain, name: s[1] }; });
      }
      if (subList.length) {
        var select = '<label class="gc-subselect"><span>商品分類</span><select aria-label="選擇商品分類" onchange="if(this.value)location.href=this.value"><option value="/product/' + curMain + '"' + (curSub ? '' : ' selected') + '>全部分類</option>';
        for (var sj = 0; sj < subList.length; sj++) {
          select += '<option value="/product/' + curMain + '/' + subList[sj].id + '"' + (subList[sj].id === curSub ? ' selected' : '') + '>' + gpEsc(gpCleanCat(subList[sj].id, subList[sj].name, true)) + '</option>';
        }
        select += '</select></label>';
        sr = '<div class="gc-subrow"><a class="gc-s' + (curSub ? '' : ' on') + '" href="/product/' + curMain + '">全部</a>';
        for (var j = 0; j < subList.length; j++) {
          sr += '<a class="gc-s' + (subList[j].id === curSub ? ' on' : '') + '" href="/product/' + curMain + '/' + subList[j].id + '">' + gpEsc(gpCleanCat(subList[j].id, subList[j].name, true)) + '</a>';
        }
        sr += '</div>';
        sr = select + sr;
      }
    }
    var mobileClass = document.querySelector('.p_row.openP[psn]') ? ' gc-mobile' : '';
    return '<div class="gc-nav' + mobileClass + '"><div class="gc-mainrow">' + mr + '</div>' + sr + '</div>';
  }
  // Windows 桌面瀏覽器無觸控滑 → 加「滑鼠」拖曳橫向滾動
  // 重點：不用 setPointerCapture（會搶走子元素 click）；touch 完全不接管（原生橫滑沒問題）；
  //      mouseup 時若拖超過 5px，才用 capture+once 攔下一次 click 避免誤觸。
  function attachDragScroll(el) {
    if (!el || el.__gcDragBound) return; el.__gcDragBound = 1;
    var isDown = false, startX = 0, startScroll = 0, moved = 0;
    el.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      isDown = true; startX = e.clientX; startScroll = el.scrollLeft; moved = 0;
    });
    document.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 3) el.scrollLeft = startScroll - dx;
    });
    document.addEventListener('mouseup', function () {
      if (!isDown) return; isDown = false;
      if (moved > 5) {
        var blocker = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
        el.addEventListener('click', blocker, true);
        setTimeout(function () { el.removeEventListener('click', blocker, true); }, 50);
      }
    });
    // 滾輪垂直 → 橫向滾
    el.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY; e.preventDefault();
      }
    }, { passive: false });
  }
  // 共用解析（可吃 document 或 fetch 回來的另一頁 DOM），供 gatherProducts 與多分頁聚合共用
  function gpParseDoc(doc) {
    var root = doc.getElementById('plist_tb') || doc;
    var imgs = root.querySelectorAll('img.pimg'), items = [], seen = {};
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i], mobileRow = img.closest('.p_row[psn],.openP[psn]');
      // Shop2000 桌機版把 psn 放在 img，手機版則放在外層 .p_row.openP。
      // 兩種版型都轉成同一份 item，避免手機皮膚掃描到 0 筆、下方又殘留原生清單。
      var psn = img.getAttribute('psn') || (mobileRow && mobileRow.getAttribute('psn'));
      if (!psn || seen[psn]) continue; seen[psn] = 1;
      var box = img.closest('td') || mobileRow || (img.parentElement && img.parentElement.parentElement);
      var a = box ? box.querySelector('a[href*="/product/p"]') : null;
      var txt = box ? box.innerText : '';
      var cleaned = String(txt || '').replace(/\s+/g, ' ').replace(/會員價\s*￥?[0-9,]+/g, ' ').replace(/台幣\s*[0-9,]+/g, ' ').replace(/NT\$?\s*[0-9,]+/g, ' ').trim();
      items.push({
        psn: psn,
        img: img.getAttribute('src') || '',
        name: a ? a.textContent.trim() : '',
        nt: (txt.match(/台幣\s*([0-9,]+)/) || [])[1] || '',
        searchText: cleaned,
        brief: '',
        aliases: ''
      });
    }
    gpDiag('parse-doc', { count: items.length, title: doc.title || '' });
    return items;
  }
  // 原生分頁總頁數：分頁列每個數字格都帶 to_p="N" 屬性（含跳末頁的 ">>17"），取最大值即總頁數
  function gpMaxNativePage(doc) {
    var els = doc.querySelectorAll('[to_p]'), max = 1;
    for (var i = 0; i < els.length; i++) {
      var v = parseInt(els[i].getAttribute('to_p'), 10);
      if (!isNaN(v) && v > max) max = v;
    }
    return max;
  }
  function gpNativeTotal(doc) {
    var rc = doc.querySelector('[name="RecordCount"],#RecordCount');
    var n = rc ? parseInt(rc.value || rc.getAttribute('value'), 10) : NaN;
    if (!isNaN(n)) return n;
    var text = (doc.body && doc.body.innerText) || '';
    var m = text.match(/共\s*([\d,]+)\s*筆/);
    return m ? parseInt(m[1].replace(/,/g, ''), 10) : 0;
  }
  function gpQueryUrl(keyword) {
    var u = new URL(location.href);
    u.searchParams.set('kw', keyword);
    ['gpq', 'gpdebug', 'to_p', 'p'].forEach(function (k) { u.searchParams.delete(k); });
    return u.pathname + '?' + u.searchParams.toString();
  }
  function gpPostBody(doc, pageNo, total) {
    var body = new URLSearchParams(), form = doc.querySelector('form#form1,form[name="form1"]');
    if (form) [].forEach.call(form.elements || [], function (el) {
      if (!el.name || el.disabled || ((el.type === 'checkbox' || el.type === 'radio') && !el.checked)) return;
      body.append(el.name, el.value || '');
    });
    body.set('fromForm1', 'Y'); body.set('p', String(pageNo)); body.set('RecordCount', String(total));
    return body.toString();
  }
  // ===== ISSUE-203 商品列表頂／底分頁 + 手機左右滑頁 =====
  // 頁數真相只認 Shop2000 原生分頁：ul.pgNo li[to_p]（目前頁是 li.dis 且文字＝to_p）、全域 p、RecordCount／「共 N 筆」。
  // 不從卡片數猜頁數；讀不到目前頁就回 ok:false，讓 renderer／手勢 fail soft。
  function gpReadNativePaging(doc, win) {
    doc = doc || document; win = win || (typeof window !== 'undefined' ? window : {});
    var els = doc.querySelectorAll('[to_p]'), pages = {}, max = 1, cur = NaN, i, v;
    for (i = 0; i < els.length; i++) {
      v = parseInt(els[i].getAttribute('to_p'), 10);
      if (isNaN(v) || v < 1) continue;
      pages[v] = 1; if (v > max) max = v;
      // 原生目前頁：<li class="dis" to_p="N">N</li>（文字必須等於 to_p，排除「上頁／下頁」這種文字不是頁碼的格）
      if (isNaN(cur) && /(^|\s)dis(\s|$)/.test(els[i].className || '') && String(els[i].textContent || '').trim() === String(v)) cur = v;
    }
    if (isNaN(cur)) { v = parseInt(win.p, 10); if (!isNaN(v) && v >= 1) cur = v; }
    if (isNaN(cur) && max === 1) cur = 1;
    var total = gpNativeTotal(doc);
    if (!total && win.RecordCount !== undefined) { v = parseInt(win.RecordCount, 10); if (!isNaN(v)) total = v; }
    var list = Object.keys(pages).map(Number);
    if (!isNaN(cur) && !pages[cur]) list.push(cur);
    list.sort(function (a, b) { return a - b; });
    var ok = !isNaN(cur) && cur >= 1 && cur <= max;
    return { ok: ok, cur: ok ? cur : NaN, max: max, total: total, pages: ok ? list : [] };
  }
  var GP_PG_JUMP_KEY = 'gp_pg_jump';
  var gpPageNavBusy = false; // 一次頁面壽命只准送出一次翻頁（換頁是整頁 POST 重載）
  // 翻頁 adapter：頂／底控制與手勢都走這裡，最後觸發 Shop2000 既有的 li[to_p] click（p=to_p; sendPage()）。
  // 找不到對應 li 才退到同一支原生 sendPage()；兩者都沒有就不動、回 false。
  function gpGoNativePage(n, state, win) {
    win = win || (typeof window !== 'undefined' ? window : {});
    state = state || gpReadNativePaging(document, win);
    n = parseInt(n, 10);
    if (gpPageNavBusy || !state.ok || isNaN(n) || n < 1 || n > state.max || n === state.cur) return false;
    var el = null, els = document.querySelectorAll('[to_p]');
    for (var i = 0; i < els.length; i++) { if (parseInt(els[i].getAttribute('to_p'), 10) === n) { el = els[i]; break; } }
    if (!el && typeof win.sendPage !== 'function') return false;
    gpPageNavBusy = true;
    setTimeout(function () { gpPageNavBusy = false; }, 4000); // 原生沒真的換頁（例如限流）時放行重試，正常情況頁面早已重載
    try { sessionStorage.setItem(GP_PG_JUMP_KEY, '1'); } catch (e) {}
    gpDiag('page-nav', { from: state.cur, to: n, via: el ? 'to_p' : 'sendPage' });
    if (el) el.click(); else { win.p = String(n); win.sendPage(); }
    return true;
  }
  // 同一個 renderer 畫頂／底兩組，避免文字、頁數、disabled 判斷分岔。
  // 搜尋模式（gpFilter 非空）皮膚已把原生分頁背景合併進同一格子，不畫可操作頁碼，只給非操作提示。
  function gpPagerHTML(state, pos, merged) {
    if (merged) return '<div class="gp-pager gp-pager-merged" data-pos="' + pos + '">搜尋結果已合併顯示，不需換頁</div>';
    if (!state || !state.ok) return '';
    var cur = state.cur, max = state.max;
    var btn = function (page, cls, label, disabled) {
      return '<button type="button" class="gp-pg ' + cls + '" data-page="' + page + '"' + (disabled ? ' disabled aria-disabled="true"' : '') + '>' + label + '</button>';
    };
    var nums = state.pages.map(function (n) {
      return '<button type="button" class="gp-pg gp-pg-num' + (n === cur ? ' cur' : '') + '" data-page="' + n + '"' + (n === cur ? ' aria-current="page"' : '') + ' aria-label="第 ' + n + ' 頁">' + n + '</button>';
    }).join('');
    return '<nav class="gp-pager" data-pos="' + pos + '" aria-label="商品分頁（' + (pos === 'top' ? '上方' : '下方') + '）">' +
      btn(cur - 1, 'gp-pg-prev', '‹ 上一頁', cur <= 1) +
      '<span class="gp-pg-info">第 <b>' + cur + '</b> / ' + max + ' 頁</span>' +
      '<span class="gp-pg-nums">' + nums + '</span>' +
      btn(cur + 1, 'gp-pg-next', '下一頁 ›', cur >= max) +
      (state.total ? '<span class="gp-pg-total">共 ' + state.total + ' 筆</span>' : '') +
      '</nav>';
  }
  function gpRenderPagers() {
    var top = document.getElementById('gp-pager-top'), bot = document.getElementById('gp-pager-bottom');
    if (!top || !bot) return null;
    var merged = !!(gpFilter && gpFilter.length);
    var state = merged ? null : gpReadNativePaging(document);
    var t = gpPagerHTML(state, 'top', merged), b = gpPagerHTML(state, 'bottom', merged);
    if (top.innerHTML !== t) top.innerHTML = t;
    if (bot.innerHTML !== b) bot.innerHTML = b;
    return state;
  }
  // 手機左右滑換頁：只在商品列表區（#gp-grid 與 .gp-pager）起手與收手；
  // 門檻 50px 且 |dx| >= 1.5|dy|；全部 passive、不 preventDefault，垂直捲動不受影響。
  // 起點或終點落在互動元件、分類橫滑列、數字輪，或有 overlay 開著時一律不翻頁；第一頁右滑／最後頁左滑靜默不動。
  var GP_SWIPE_MIN = 50, GP_SWIPE_RATIO = 1.5;
  var GP_SWIPE_SKIP = 'a,button,input,select,textarea,[contenteditable],.gp-track,.gp-nm,.im,.gp-qty,.gc-mainrow,.gc-subrow,.gc-nav,#gp-wheel-strip,#gp-wheel,#gp-detail,#gp-lb,.gp-search';
  function gpOverlayOpen() {
    var d = document.getElementById('gp-detail'), lb = document.getElementById('gp-lb'), w = document.getElementById('gp-wheel');
    return !!((d && !d.hidden) || (lb && lb.style.display && lb.style.display !== 'none') || (w && /(^|\s)on(\s|$)/.test(w.className)) || /(^|\s)gpd-open(\s|$)/.test(document.body.className || ''));
  }
  function gpSwipeTargetOk(t) {
    if (!t || !t.closest) return false;
    if (!t.closest('#gp-grid,.gp-pager')) return false;
    return !t.closest(GP_SWIPE_SKIP);
  }
  function gpAttachListSwipe(root, go) {
    var st = null;
    root.addEventListener('touchstart', function (e) {
      st = null;
      if (e.touches.length !== 1 || gpOverlayOpen() || !gpSwipeTargetOk(e.target)) return;
      var t = e.touches[0]; st = { x: t.clientX, y: t.clientY, id: t.identifier };
    }, { passive: true });
    root.addEventListener('touchmove', function (e) { if (st && e.touches.length !== 1) st = null; }, { passive: true });
    root.addEventListener('touchcancel', function () { st = null; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      var s = st; st = null;
      if (!s || !e.changedTouches.length) return;
      var t = e.changedTouches[0]; if (t.identifier !== s.id) return;
      var dx = t.clientX - s.x, dy = t.clientY - s.y;
      if (Math.abs(dx) < GP_SWIPE_MIN || Math.abs(dx) < GP_SWIPE_RATIO * Math.abs(dy)) return;
      if (gpOverlayOpen()) return;
      var endTarget = document.elementFromPoint(t.clientX, t.clientY);
      if (!endTarget || !gpSwipeTargetOk(endTarget)) return;
      if (gpFilter && gpFilter.length) return; // 搜尋合併模式不換頁，避免丟掉合併結果
      var state = gpReadNativePaging(document);
      if (!state.ok) return;
      go(dx < 0 ? state.cur + 1 : state.cur - 1, state);
    }, { passive: true });
  }
  function gpAttachPagerClicks(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('.gp-pager button[data-page]'); if (!b || b.disabled) return;
      e.preventDefault(); e.stopPropagation(); gpGoNativePage(b.getAttribute('data-page'));
    });
  }
  function gpScrollToListTop() {
    var hit = false;
    try { hit = sessionStorage.getItem(GP_PG_JUMP_KEY) === '1'; if (hit) sessionStorage.removeItem(GP_PG_JUMP_KEY); } catch (e) {}
    if (!hit) return;
    var el = document.getElementById('gp-head') || document.getElementById('gp-pager-top');
    if (el && el.scrollIntoView) setTimeout(function () { try { el.scrollIntoView({ block: 'start' }); } catch (e) {} }, 50);
  }
  function gpMergeItems(target, items) {
    var seen = {}; target.forEach(function (p) { seen[p.psn] = 1; });
    items.forEach(function (p) { if (!seen[p.psn]) { seen[p.psn] = 1; target.push(p); } });
    return target;
  }
  function gpSearchCacheKey() {
    return 'grand_search_items_v7:' + location.pathname + ':' + gpRawTokens.join('|');
  }
  function gpLoadSearchCache() {
    if (!gpRawTokens.length) return [];
    try {
      var c = JSON.parse(sessionStorage.getItem(gpSearchCacheKey()) || 'null');
      return c && Date.now() - c.ts < 15 * 60 * 1000 && Array.isArray(c.items) ? c.items : [];
    } catch (_) { return []; }
  }
  function gpSaveSearchCache(items) {
    if (!gpRawTokens.length) return;
    try { sessionStorage.setItem(gpSearchCacheKey(), JSON.stringify({ ts: Date.now(), items: items })); } catch (_) {}
  }
  function gpDelay() { return new Promise(function (resolve) { setTimeout(resolve, 280); }); }
  var GP_MAX_FETCH_PAGES = 15; // 節流上限：避免多關鍵字搜尋時把 Shop2000 整批分頁掃光，觸發「請放慢操作速度」限流
  // 多關鍵字搜尋時，原生引擎只用第一個字搜，命中可能跨多個原生分頁；
  // 這裡把剩下的分頁一頁一頁抓回來（同網域 fetch，帶 cookie），合併後再做 AND 過濾，才不會漏掉沒出現在第 1 頁的商品。
  // 2026-06-26 James 核定加入。
  function gpExpandMultiPage(baseItems) {
    var raws = gpRawTokens.length ? gpRawTokens : gpFilter.slice();
    var probes = [], chain = Promise.resolve();
    gpSearchBusy = true; gpSearchComplete = false; gpAllItems = baseItems.slice();
    gpSearchStatus = '搜尋中…正在比較關鍵字範圍'; renderPrettyGrid(gpAllItems);
    raws.forEach(function (raw, tokenIndex) {
      gpQueryVariants(raw).forEach(function (variant) {
        chain = chain.then(gpDelay).then(function () {
          return fetch(gpQueryUrl(variant), { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
            var doc = new DOMParser().parseFromString(html, 'text/html');
            probes.push({ tokenIndex: tokenIndex, raw: raw, variant: variant, doc: doc, total: gpNativeTotal(doc), items: gpParseDoc(doc) });
          });
        });
      });
    });
    return chain.then(function () {
      var groups = raws.map(function (raw, i) {
        var ps = probes.filter(function (p) { return p.tokenIndex === i; });
        return { raw: raw, probes: ps, total: ps.reduce(function (n, p) { return n + p.total; }, 0) };
      });
      groups.sort(function (a, b) { return a.total - b.total; });
      var anchor = groups[0], budget = Math.max(0, GP_MAX_FETCH_PAGES - anchor.probes.length), scanned = 0, advertised = anchor.total;
      gpAllItems = baseItems.slice();
      gpDiag('anchor-selected', { anchor: anchor.raw, total: anchor.total, candidates: groups.map(function (g) { return { token: g.raw, total: g.total }; }) });
      var pages = [], maxByProbe = [];
      anchor.probes.forEach(function (p) {
        scanned += p.items.length; gpMergeItems(gpAllItems, p.items);
        maxByProbe.push({ probe: p, max: Math.max(gpMaxNativePage(p.doc), Math.ceil(p.total / 40)) });
      });
      for (var pg = 2; budget > 0; pg++) {
        var added = false;
        maxByProbe.forEach(function (x) { if (budget > 0 && pg <= x.max) { pages.push({ probe: x.probe, page: pg }); budget--; added = true; } });
        if (!added) break;
      }
      gpSearchStatus = '搜尋中… 已掃描 ' + scanned + '／' + advertised + ' 筆'; renderPrettyGrid(gpAllItems);
      var work = Promise.resolve();
      pages.forEach(function (job) {
        work = work.then(gpDelay).then(function () {
          return fetch(gpQueryUrl(job.probe.variant), { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: gpPostBody(job.probe.doc, job.page, job.probe.total) })
            .then(function (r) { return r.text(); }).then(function (html) {
              var doc = new DOMParser().parseFromString(html, 'text/html'), items = gpParseDoc(doc);
              scanned += items.length; gpMergeItems(gpAllItems, items);
              gpSearchStatus = '搜尋中… 已掃描 ' + scanned + '／' + advertised + ' 筆';
              gpDiag('expand-page', { keyword: job.probe.variant, page: job.page, count: items.length, merged: gpAllItems.length }); renderPrettyGrid(gpAllItems);
            });
        });
      });
      return work.then(function () {
        gpSearchBusy = false; gpSearchComplete = true;
        gpSearchStatus = scanned < advertised ? ('已掃描前 ' + scanned + ' 筆（共 ' + advertised + ' 筆），請再加一個關鍵字縮小範圍') : ('已掃描 ' + scanned + ' 筆');
        gpSaveSearchCache(gpAllItems);
        renderPrettyGrid(gpAllItems); return gpAllItems;
      });
    }).catch(function (err) {
      gpSearchBusy = false; gpSearchComplete = true; gpSearchStatus = '搜尋暫時中斷，請稍後再試'; gpDiag('expand-error', String(err)); renderPrettyGrid(gpAllItems); return gpAllItems;
    });
  }
  function gatherProducts() {
    return gpParseDoc(document);
  }
  function productContainer() {
    var pt = document.getElementById('plist_tb'); if (pt) return pt; // 真正的商品清單容器
    var img = document.querySelector('img.pimg'); if (!img) return null;
    var el = img; for (var i = 0; i < 6; i++) { el = el.parentElement; if (!el) break; if (el.querySelectorAll('img.pimg').length >= 4) return el; }
    return null;
  }
  function gpHideNativeProductLists() {
    var pls = document.querySelectorAll('[id^="plist_tb"]');
    for (var i = 0; i < pls.length; i++) pls[i].style.setProperty('display', 'none', 'important');
    // 手機版沒有 #plist_tb，每件商品是 .p_row.openP[psn]。
    var rows = document.querySelectorAll('.p_row.openP[psn]');
    for (var j = 0; j < rows.length; j++) rows[j].style.setProperty('display', 'none', 'important');
  }
  function ensureBuyct(v) {
    var bc = document.getElementById('buyct');
    if (!bc) { bc = document.createElement('input'); bc.type = 'hidden'; bc.id = 'buyct'; document.body.appendChild(bc); }
    bc.value = v; return bc;
  }
  /* 商品規則(用隱藏iframe載單品頁、等JS填好#buyct才讀):min=最少件數,step=倍數,ask=詢價 */
  var gpRules = {}, gpPending = {};
  function gpFetchRule(psn) {
    if (gpRules[psn]) return Promise.resolve(gpRules[psn]);
    if (gpPending[psn]) return gpPending[psn];
    gpPending[psn] = new Promise(function (resolve) {
      var ifr = document.createElement('iframe');
      ifr.style.cssText = 'position:absolute;left:-9999px;width:600px;height:400px;border:0';
      ifr.src = '/product/p' + psn;
      var done = false, t;
      function finish(rule) {
        if (done) return; done = true; clearTimeout(t);
        gpRules[psn] = rule; delete gpPending[psn];
        try { ifr.parentNode.removeChild(ifr); } catch (e) {}
        resolve(rule);
      }
      function read() {
        try {
          var d = ifr.contentDocument; if (!d || !d.body) return;
          var bodyTxt = d.body.innerText || '';
          var loaded = /分類位置|加入到收藏匣|簡要說明|會員價/.test(bodyTxt);
          if (!loaded) return; // 單品頁還沒載好
          var bc = d.getElementById('buyct');
          var rule = { min: 1, step: 1, ask: false, brief: '' };
          if (bc) {
            var opts = [].map.call(bc.options, function (o) { return parseInt(o.value, 10); }).filter(function (v) { return v > 0; });
            if (opts.length === 0) return; // #buyct 存在但 JS 還沒填，再等
            rule.min = opts[0]; rule.step = opts.length > 1 ? (opts[1] - opts[0]) : opts[0];
            if (rule.step < 1) rule.step = rule.min;
          }
          // 沒 #buyct 的商品(例 AI 上架未開放訂購) → 仍可用 mycar_bk 加購，視為一般 min1/step1，不詢價
          var tiems = d.querySelectorAll('.p_tiem');
          if (tiems.length >= 2) { var bf = (tiems[1].innerText || '').trim(); if (bf && bf.length < 200) rule.brief = bf; }
          finish(rule);
        } catch (e) {}
      }
      ifr.onload = function () {
        var tries = 0;
        var iv = setInterval(function () { read(); if (done) clearInterval(iv); else if (tries++ > 25) { clearInterval(iv); finish({ min: 1, step: 1, ask: false, brief: '' }); } }, 200);
      };
      t = setTimeout(function () { finish({ min: 1, step: 1, ask: false, brief: '' }); }, 8000);
      document.body.appendChild(ifr);
    });
    return gpPending[psn];
  }
  function gpRoundQty(q, rule) {
    q = parseInt(q, 10); if (isNaN(q) || q < rule.min) q = rule.min;
    var off = (q - rule.min) % rule.step;
    if (off !== 0) q = q - off + rule.step; // 向上進位到合法
    if (q < rule.min) q = rule.min;
    return q;
  }
  function gpSyncCount() {
    var g = document.querySelector('#buyGs'), c = document.getElementById('gp-cnt');
    if (c) c.textContent = g ? (g.innerText.trim() || '0') : '0';
  }
  var GP_TRACK_CACHE = 'grand_tracking_v1';
  var GP_TRACK_PENDING = 'grand_tracking_pending';
  var gpTracked = {};
  var gpTrackPromise = null;
  function gpTrackSvg() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.2 3.5 8.8A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8.5 1.1c0 6.4-8.5 11.7-8.5 11.7Z" fill="none" stroke="#565959" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }
  function gpTrackSet(psn, on) {
    psn = String(psn);
    if (on) gpTracked[psn] = 1; else delete gpTracked[psn];
    try { sessionStorage.setItem(GP_TRACK_CACHE, JSON.stringify({ ts: Date.now(), psns: Object.keys(gpTracked) })); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.gp-track[data-psn="' + psn.replace(/"/g, '') + '"]'), function (b) {
      b.classList.toggle('on', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = on ? '已在追蹤清單，再按一次移除' : '加入追蹤清單';
      b.setAttribute('aria-label', label); b.title = label;
      var small = b.querySelector('small'); if (small) small.textContent = on ? '已收藏' : '加入收藏';
    });
  }
  function gpTrackToast(message, withLink) {
    var old = document.getElementById('gp-track-toast'); if (old) old.remove();
    var t = document.createElement('div'); t.id = 'gp-track-toast'; t.textContent = message;
    if (withLink) { var a = document.createElement('a'); a.href = '/member/my_box'; a.textContent = '查看'; t.appendChild(a); }
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }
  function gpTrackingLoginResponse(r, html) {
    return /\/shop2000_prog\/member\/mem_login/i.test((r && r.url) || '') || /form_login_mem|id=["']?pwboss/i.test(html || '');
  }
  function gpLoadTracking() {
    if (gpTrackPromise) return gpTrackPromise;
    try {
      var cached = JSON.parse(sessionStorage.getItem(GP_TRACK_CACHE) || 'null');
      if (cached && Date.now() - cached.ts < 90000 && Array.isArray(cached.psns)) {
        gpTracked = {}; cached.psns.forEach(function (p) { gpTracked[String(p)] = 1; });
        gpTrackPromise = Promise.resolve(gpTracked); return gpTrackPromise;
      }
    } catch (e) {}
    gpTrackPromise = fetch('/member/my_box', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
      return r.text().then(function (html) {
        if (!r.ok || gpTrackingLoginResponse(r, html)) throw new Error('login');
        var doc = new DOMParser().parseFromString(html, 'text/html'), next = {};
        [].forEach.call(doc.querySelectorAll('img.pimg[psn]'), function (im) { next[String(im.getAttribute('psn'))] = 1; });
        gpTracked = next;
        try { sessionStorage.setItem(GP_TRACK_CACHE, JSON.stringify({ ts: Date.now(), psns: Object.keys(gpTracked) })); } catch (e) {}
        return gpTracked;
      });
    }).catch(function () { return gpTracked; });
    return gpTrackPromise;
  }
  function gpRefreshTracking() {
    gpTrackPromise = null;
    try { sessionStorage.removeItem(GP_TRACK_CACHE); } catch (e) {}
    return gpLoadTracking().then(function () {
      [].forEach.call(document.querySelectorAll('.gp-track'), function (b) {
        var psn = b.getAttribute('data-psn'); gpTrackSet(psn, !!gpTracked[String(psn)]);
      });
      return gpTracked;
    });
  }
  function gpCameFromTrackingList() {
    try {
      var u = new URL(document.referrer || '', location.href);
      return u.origin === location.origin && u.pathname === '/member/my_box';
    } catch (e) { return false; }
  }
  function gpWatchTrackingReturn() {
    if (gpCameFromTrackingList()) gpRefreshTracking();
    window.addEventListener('pageshow', function (e) {
      // 瀏覽器「上一頁」可能直接從 BFCache 還原舊紅心，不會重新執行 run()。
      if (e.persisted) gpRefreshTracking();
    });
  }
  function gpTrackButton(psn) {
    var on = !!gpTracked[String(psn)], label = on ? '已在追蹤清單，再按一次移除' : '加入追蹤清單';
    return '<button type="button" class="gp-track' + (on ? ' on' : '') + '" data-psn="' + gpEsc(psn) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + label + '" title="' + label + '">' + gpTrackSvg() + '</button>';
  }
  function gpToggleTracking(psn, button) {
    psn = String(psn || ''); if (!psn || (button && button.disabled)) return Promise.resolve(false);
    var was = !!gpTracked[psn], want = !was;
    gpTrackSet(psn, want);
    if (button) { button.disabled = true; button.classList.remove('pop'); void button.offsetWidth; button.classList.add('pop'); }
    return fetch('/member/my_box', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: (want ? 'psn=' : 'delsn=') + encodeURIComponent(psn)
    }).then(function (r) {
      return r.text().then(function (html) {
        if (!r.ok) throw new Error('http');
        if (gpTrackingLoginResponse(r, html)) {
          gpTrackSet(psn, was);
          try { sessionStorage.setItem(GP_TRACK_PENDING, JSON.stringify({ psn: psn, ts: Date.now() })); } catch (e) {}
          openGrandLogin(); return false;
        }
        gpTrackToast(want ? '已加入追蹤清單' : '已從追蹤清單移除', want); return true;
      });
    }).catch(function () {
      gpTrackSet(psn, was); gpTrackToast('加入失敗，請稍後再試', false); return false;
    }).then(function (ok) { if (button) button.disabled = false; return ok; });
  }
  function gpResumePendingTracking() {
    var p = null;
    try { p = JSON.parse(sessionStorage.getItem(GP_TRACK_PENDING) || 'null'); } catch (e) {}
    if (!p || !p.psn || Date.now() - p.ts > 10 * 60 * 1000) {
      try { sessionStorage.removeItem(GP_TRACK_PENDING); } catch (e) {} return;
    }
    gpLoadTracking().then(function () {
      if (gpTracked[String(p.psn)]) { try { sessionStorage.removeItem(GP_TRACK_PENDING); } catch (e) {} return; }
      gpToggleTracking(String(p.psn)).then(function (ok) { if (ok) try { sessionStorage.removeItem(GP_TRACK_PENDING); } catch (e) {} });
    });
  }
  /* 商品詳情：只在客人點商品名稱/圖片時唯讀抓單品頁，避免列表預抓觸發 Shop2000 限流。 */
  var gpDetailCache = {}, gpDetailPending = {}, gpDetailLastFocus = null, gpDetailIndex = 0, gpDetailTouchX = 0;
  function gpDetailRow(doc, label) {
    var rows = doc.querySelectorAll('tr');
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].querySelectorAll('td,th');
      if (cells.length < 2 || (cells[0].textContent || '').indexOf(label) === -1) continue;
      return (cells[1].textContent || '').replace(/\s+/g, ' ').trim();
    }
    return '';
  }
  /* 詳情圖片統一入口：只收同 psn 圖片、轉成 o.jpg 大圖、去重保序。 */
  function gpDetailAddImage(src, psn, rawImages, seenImages) {
    src = String(src || '');
    if (src.indexOf('/' + psn + '-') === -1 || !/\.(jpe?g|png|webp)(\?|$)/i.test(src)) return;
    try { src = new URL(src, location.href).href; } catch (e) {}
    src = src.replace(/-(\d+)\.jpg(\?.*)?$/i, '-$1o.jpg$2');
    if (!seenImages[src]) { seenImages[src] = 1; rawImages.push(src); }
  }
  /* ISSUE-202：Shop2000 額外照片改由頁內 var imgstr='|5||1||2|' 經 showPage() 動態產生，
     DOMParser 不執行腳本，只能從 script 文字安全抽序號；格式不合即回空陣列（fail closed，不 eval、不猜圖）。 */
  function gpDetailImgstrSeq(doc) {
    var scripts = doc.querySelectorAll('script');
    for (var i = 0; i < scripts.length; i++) {
      var m = (scripts[i].textContent || '').match(/var\s+imgstr\s*=\s*(['"])([\d|]*)\1/);
      if (!m) continue;
      var seq = [], seen = {}, parts = m[2].split('|');
      for (var j = 0; j < parts.length; j++) {
        if (!parts[j]) continue;
        if (!/^\d{1,4}$/.test(parts[j]) || seq.length >= 100) return [];
        if (!seen[parts[j]]) { seen[parts[j]] = 1; seq.push(parts[j]); }
      }
      return seq;
    }
    return [];
  }
  function gpParseDetail(doc, psn, fallback) {
    var rawImages = [], seenImages = {};
    [].forEach.call(doc.querySelectorAll('img[src]'), function (im) {
      gpDetailAddImage(im.getAttribute('src'), psn, rawImages, seenImages);
    });
    if (!rawImages.length && fallback.img) { var fb = fallback.img.replace(/-(\d+)\.jpg/i, '-$1o.jpg'); seenImages[fb] = 1; rawImages.push(fb); }
    var imgSeq = gpDetailImgstrSeq(doc);
    if (imgSeq.length && rawImages.length) {
      // 只用已確認同 psn 的主圖當 base 還原其餘序號，不拼別商品／別店圖片。
      var baseMatch = rawImages[0].match(new RegExp('^(.*/)' + psn + '-\\d+o\\.jpg', 'i'));
      if (baseMatch) imgSeq.forEach(function (n) { gpDetailAddImage(baseMatch[1] + psn + '-' + n + 'o.jpg', psn, rawImages, seenImages); });
    }
    var paras = [], seenParas = {};
    [].forEach.call(doc.querySelectorAll('p'), function (p) {
      var text = (p.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length > 500 || /服務時間|Copyright|版權所有/.test(text) || seenParas[text]) return;
      seenParas[text] = 1; paras.push(text);
    });
    var title = (doc.title || fallback.name || '').replace(/\s+/g, ' ').trim();
    var bodyText = ((doc.body && doc.body.innerText) || '').replace(/\s+/g, ' ').trim();
    // Shop2000 真手機版不使用兩欄 table，而是「分類位置：值」「商品代碼：值」獨立區塊。
    var mobileCategory = (bodyText.match(/分類位置[：:]\s*([^\s]+?)(?=\s*商品代碼[：:]|\s*一般價|$)/) || [])[1] || '';
    var mobileCode = (bodyText.match(/商品代碼[：:]\s*([A-Za-z0-9_-]+)/) || [])[1] || '';
    var mobileBrief = (bodyText.match(/(日本直送商品[，,。]?\s*內容量[：:]\s*[^\s]+(?:\s+(?:pieces|個入|入))?)/i) || [])[1] || '';
    var descTitle = '', descLines = [];
    paras.forEach(function (text) {
      if (!descTitle && text !== title && text.length > 12) descTitle = text;
      else if (text !== title && text !== descTitle) descLines.push(text);
    });
    return {
      psn: String(psn), title: title || fallback.name || '', images: rawImages,
      category: gpDetailRow(doc, '分類位置') || mobileCategory, code: gpDetailRow(doc, '商品代碼') || mobileCode,
      brief: gpDetailRow(doc, '簡要說明') || mobileBrief || fallback.brief || '',
      descTitle: descTitle || title || fallback.name || '', descLines: descLines
    };
  }
  function gpFetchDetail(psn, fallback) {
    psn = String(psn);
    if (gpDetailCache[psn]) return Promise.resolve(gpDetailCache[psn]);
    if (gpDetailPending[psn]) return gpDetailPending[psn];
    gpDetailPending[psn] = fetch('/product/p' + encodeURIComponent(psn), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var detail = gpParseDetail(doc, psn, fallback || {}); gpDetailCache[psn] = detail; return detail;
      }).finally(function () { delete gpDetailPending[psn]; });
    return gpDetailPending[psn];
  }
  function gpEnsureDetailModal() {
    var modal = document.getElementById('gp-detail'); if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'gp-detail'; modal.hidden = true;
    modal.innerHTML = '<div class="gpd-backdrop" data-gpd-close></div><section class="gpd-dialog" role="dialog" aria-modal="true" aria-labelledby="gpd-title">' +
      '<button class="gpd-close" type="button" data-gpd-close aria-label="關閉商品詳情">×</button>' +
      '<div class="gpd-loading" aria-live="polite">商品資料載入中…</div><div class="gpd-content" hidden>' +
      '<div class="gpd-gallery"><div class="gpd-stage"><img id="gpd-image" alt=""><button class="gpd-arrow prev" type="button" aria-label="上一張照片">‹</button><button class="gpd-arrow next" type="button" aria-label="下一張照片">›</button><span class="gpd-count"></span></div><div class="gpd-thumbs" aria-label="商品圖片縮圖"></div></div>' +
      '<div class="gpd-info"><div class="gpd-title-row"><div><span class="gpd-eye">日本直送・精選商品</span><h2 id="gpd-title"></h2></div><button class="gp-track gpd-track" type="button" aria-label="加入追蹤清單"><span>' + gpTrackSvg() + '</span><small>加入收藏</small></button></div>' +
      '<dl class="gpd-meta"><div><dt>分類位置</dt><dd data-gpd="category"></dd></div><div><dt>商品代碼</dt><dd><code data-gpd="code"></code></dd></div><div><dt>簡要說明</dt><dd data-gpd="brief"></dd></div></dl>' +
      '<section class="gpd-desc"><h3>商品說明</h3><strong data-gpd="desc-title"></strong><div data-gpd="desc-lines"></div></section><button class="gpd-continue" type="button" data-gpd-close>關閉並繼續逛商品</button></div></div>' +
      '<div class="gpd-error" hidden><strong>商品資料暫時載入失敗</strong><p>可以改看原商品頁，或稍後再試。</p><a class="gpd-original" href="/product">查看原商品頁</a></div></section>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) {
      var close = e.target.closest('[data-gpd-close]'); if (close) { gpCloseDetail(); return; }
      var track = e.target.closest('.gpd-track');
      if (track) { e.preventDefault(); e.stopPropagation(); gpToggleTracking(track.getAttribute('data-psn'), track); return; }
      var thumb = e.target.closest('.gpd-thumb'); if (thumb) { gpDetailIndex = +thumb.getAttribute('data-i') || 0; gpDrawDetailGallery(); return; }
      if (e.target.closest('.gpd-arrow.prev')) { gpDetailIndex--; gpDrawDetailGallery(); }
      if (e.target.closest('.gpd-arrow.next')) { gpDetailIndex++; gpDrawDetailGallery(); }
    });
    var stage = modal.querySelector('.gpd-stage');
    stage.addEventListener('touchstart', function (e) { gpDetailTouchX = e.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var d = e.changedTouches[0].clientX - gpDetailTouchX;
      if (Math.abs(d) > 45 && modal.__detail && modal.__detail.images.length > 1) { gpDetailIndex += d < 0 ? 1 : -1; gpDrawDetailGallery(); }
    }, { passive: true });
    return modal;
  }
  function gpDrawDetailGallery() {
    var modal = document.getElementById('gp-detail'), d = modal && modal.__detail; if (!d) return;
    var len = d.images.length || 1; gpDetailIndex = (gpDetailIndex % len + len) % len;
    var image = modal.querySelector('#gpd-image'); image.src = d.images[gpDetailIndex] || ''; image.alt = d.title + ' 商品照片 ' + (gpDetailIndex + 1);
    modal.querySelector('.gpd-count').textContent = (gpDetailIndex + 1) + ' / ' + len;
    [].forEach.call(modal.querySelectorAll('.gpd-arrow'), function (b) { b.hidden = len < 2; });
    [].forEach.call(modal.querySelectorAll('.gpd-thumb'), function (b, i) { b.classList.toggle('active', i === gpDetailIndex); });
  }
  function gpShowDetail(detail) {
    var modal = gpEnsureDetailModal(); modal.__detail = detail; gpDetailIndex = 0;
    modal.querySelector('#gpd-title').textContent = detail.title;
    ['category', 'code', 'brief', 'desc-title'].forEach(function (key) { modal.querySelector('[data-gpd="' + key + '"]').textContent = detail[key === 'desc-title' ? 'descTitle' : key] || '—'; });
    var lines = detail.descLines.length ? detail.descLines : (detail.brief ? [detail.brief] : []);
    modal.querySelector('[data-gpd="desc-lines"]').innerHTML = lines.map(function (x) { return '<p>' + gpEsc(x) + '</p>'; }).join('');
    var track = modal.querySelector('.gpd-track'); track.setAttribute('data-psn', detail.psn); gpTrackSet(detail.psn, !!gpTracked[detail.psn]);
    modal.querySelector('.gpd-original').href = '/product/p' + encodeURIComponent(detail.psn);
    modal.querySelector('.gpd-thumbs').innerHTML = detail.images.map(function (src, i) { return '<button type="button" class="gpd-thumb' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" aria-label="查看第 ' + (i + 1) + ' 張照片"><img src="' + gpEsc(src) + '" alt=""></button>'; }).join('');
    modal.querySelector('.gpd-loading').hidden = true; modal.querySelector('.gpd-error').hidden = true; modal.querySelector('.gpd-content').hidden = false;
    gpDrawDetailGallery(); modal.querySelector('.gpd-close').focus();
  }
  function gpOpenDetail(psn, fallback, trigger) {
    var modal = gpEnsureDetailModal(); gpDetailLastFocus = trigger || document.activeElement;
    modal.hidden = false; document.body.classList.add('gpd-open');
    modal.querySelector('.gpd-dialog').scrollTop = 0;
    modal.querySelector('.gpd-loading').hidden = false; modal.querySelector('.gpd-content').hidden = true; modal.querySelector('.gpd-error').hidden = true;
    gpFetchDetail(psn, fallback).then(gpShowDetail).catch(function () {
      modal.querySelector('.gpd-loading').hidden = true; modal.querySelector('.gpd-content').hidden = true; modal.querySelector('.gpd-error').hidden = false;
      modal.querySelector('.gpd-original').href = '/product/p' + encodeURIComponent(psn);
    });
  }
  function gpCloseDetail() {
    var modal = document.getElementById('gp-detail'); if (!modal) return;
    modal.hidden = true; document.body.classList.remove('gpd-open');
    if (gpDetailLastFocus && gpDetailLastFocus.focus) gpDetailLastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    var modal = document.getElementById('gp-detail'); if (!modal || modal.hidden) return;
    if (e.key === 'Escape') gpCloseDetail();
    else if (e.key === 'ArrowLeft' && modal.__detail && modal.__detail.images.length > 1) { gpDetailIndex--; gpDrawDetailGallery(); }
    else if (e.key === 'ArrowRight' && modal.__detail && modal.__detail.images.length > 1) { gpDetailIndex++; gpDrawDetailGallery(); }
  });
  function renderPrettyGrid(items) {
    var grid = document.getElementById('gp-grid'); if (!grid) return;
    var gpRawItems = items;
    items = gpApplyFilter(items);
    // ISSUE-147：多關鍵字（例：「MDM 禮盒」）在客人端 AND 篩完是空的 → 退回只用第一個關鍵字顯示，
    // 避免客戶打開分享連結看到空白頁（店長端 bossStepAside 不走皮膚、不受影響）。
    // 只在「搜尋已完成」才退回，避免分頁還沒抓齊就誤判成空。
    var gpWidenedTo = '';
    if (!items.length && gpFilter && gpFilter.length > 1 && gpSearchComplete) {
      var gpFirstTok = gpFilter[0];
      items = gpRawItems.filter(function (p) { return gpSynMatch(gpFirstTok, gpItemHaystack(p)); });
      if (items.length) gpWidenedTo = (gpRawTokens && gpRawTokens.length ? gpRawTokens[0] : gpFilter[0]);
    }
    // Shop2000 的 psn 是商品建立流水號；搜尋結果跨頁合併後，統一讓最新上架的商品排前面。
    // 只影響搜尋，不改動一般分類頁原本的排序。
    if (gpFilter && gpFilter.length) {
      items = items.slice().sort(function (a, b) {
        var ap = parseInt(a.psn, 10), bp = parseInt(b.psn, 10);
        if (isNaN(ap) || isNaN(bp)) return 0;
        return bp - ap;
      });
    }
    gpDiag('render-grid', { items: items.length, filter: gpFilter, scope: gpSearchScopeNorm });
    var status = document.getElementById('gp-search-status'); if (status) status.textContent = gpSearchStatus;
    if (!items.length && gpFilter && !gpSearchComplete) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:40px 16px;text-align:center;color:#666;font-size:14px;">搜尋中…</div>';
      gpSyncCount(); return;
    }
    if (!items.length && gpFilter) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:40px 16px;text-align:center;color:#666;font-size:14px;">本分類內找不到符合「' + gpEsc(gpFilter.join(' ')) + '」的商品</div>';
      gpSyncCount();
      return;
    }
    grid.innerHTML = items.map(function (p) {
      var price = p.nt ? ('NT$' + p.nt + '<small> 起</small>') : '<small>詢價</small>';
      var full = p.img.replace(/-(\d+)\.jpg/, '-$1o.jpg');
      return '<div class="gp-card" data-psn="' + gpEsc(p.psn) + '">' +
        '<div class="gp-imw"><img class="im" src="' + gpEsc(p.img) + '" data-full="' + gpEsc(full) + '" loading="lazy">' + gpTrackButton(p.psn) + '</div>' +
        '<div class="gp-bd"><button class="gp-nm" type="button" aria-label="查看商品詳情：' + gpEsc(p.name) + '">' + gpEsc(p.name) + '</button><div class="gp-pr">' + price + '</div>' +
        '<div class="gp-dlv">日本直送・原裝到府</div>' +
        '<div class="gp-brief"></div>' +
        '<div class="gp-row"><div class="gp-qty"><button class="dec" type="button">−</button><input class="n" type="number" min="1" max="999" value="1" inputmode="numeric" title="可手打或點開選"><button class="inc" type="button">＋</button></div>' +
        '<button class="gp-add" type="button">加入購物車</button></div></div></div>';
    }).join('');
    if (gpWidenedTo) {
      grid.insertAdjacentHTML('afterbegin', '<div style="grid-column:1/-1;padding:10px 14px;margin-bottom:2px;background:#FFF6E5;border:1px solid #FFE8B3;border-radius:8px;color:#8a6d00;font-size:13px;line-height:1.5;">沒有同時符合「' + gpEsc(gpRawTokens && gpRawTokens.length ? gpRawTokens.join(' ') : gpFilter.join(' ')) + '」的商品，已為您顯示「' + gpEsc(gpWidenedTo) + '」的搜尋結果。</div>');
    }
    // 已快取的卡片立即顯示 brief（不主動預抓，避免後端速率限制「請放慢操作速度」）
    [].forEach.call(grid.querySelectorAll('.gp-card'), function (c) {
      var psn = c.getAttribute('data-psn'), r = gpRules[psn];
      if (r) gpApplyBriefToCard(c, r);
    });
    gpLoadTracking().then(function () {
      [].forEach.call(grid.querySelectorAll('.gp-track'), function (b) {
        var psn = b.getAttribute('data-psn'); gpTrackSet(psn, !!gpTracked[String(psn)]);
      });
    });
    gpSyncCount();
  }
  function gpApplyBriefToCard(card, rule) {
    var b = card.querySelector('.gp-brief'); if (!b) return;
    var txt = '';
    if (rule.brief) txt = '📌 ' + rule.brief;
    else if (rule.step > 1) txt = '📦 ' + rule.step + ' 個一組（最少 ' + rule.min + ' 件）';
    if (txt) { b.textContent = txt; b.classList.add('on'); }
  }
  /* 預抓已關閉(被 Shop2000 速率限制「請放慢操作速度」擋)。保留空函式避免舊呼叫炸錯。 */
  function gpKickPrefetch() {}
  function buildPrettyList(liveCats) {
    if (document.getElementById('gp-wrap')) return;
    // 若 URL 帶 gpq=（完整多關鍵字查詢）優先用它；否則 fallback 到 kw=
    // gpq= 是皮膚自己加的，kw= 只存第一個關鍵字（傳給 Shop2000 用）
    if (gpFilter === null) {
      var gpqM = location.search.match(/[?&]gpq=([^&]*)/);
      var kwM  = location.search.match(/[?&]kw=([^&]*)/);
      var raw  = gpqM ? gpqM[1] : (kwM ? kwM[1] : '');
      if (raw) {
        var decoded = decodeURIComponent(raw.replace(/\+/g, ' '));
        gpRawTokens = gpRawTokenize(decoded); gpFilter = gpTokenize(decoded);
      }
    }
    gpSearchScopeNorm = gpNorm(gpScopeText());
    var items = gatherProducts();
    gpMergeItems(items, gpLoadSearchCache());
    if (items.length < 4 && !gpFilter) {
      gpDiag('skip-build', { reason: 'insufficient-items-no-query', items: items.length, url: location.href });
      return; // 商品還沒載好且沒有搜尋需求就先不做
    }
    // 樣式
    if (!document.getElementById('gp-css')) {
      var css = document.createElement('style'); css.id = 'gp-css';
      css.textContent = [
        '#gp-wrap{max-width:1240px;margin:0 auto;padding:8px 12px 110px;background:#fff;font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif}',
        '#gp-head{padding:10px 2px 12px}#gp-head .t{font-size:19px;font-weight:900;color:#0F1111}#gp-head .s{font-size:12px;color:#565959}',
        '#gp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}',
        /* ISSUE-203 頂／底分頁列 */
        '.gp-pager{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 8px;padding:8px 0;font-size:13px;color:#565959}',
        '#gp-pager-top .gp-pager{margin-bottom:6px}#gp-pager-bottom .gp-pager{margin-top:14px;padding-bottom:8px}',
        '.gp-pager-merged{padding:6px 12px;font-size:12px;color:#8a6d00;background:#FFF6E5;border:1px solid #FFE8B3;border-radius:8px;justify-content:flex-start}',
        '.gp-pg{min-height:44px;min-width:44px;padding:0 14px;border:1px solid #D5D9D9;border-radius:22px;background:#fff;color:#0F1111;font-size:14px;font-weight:700;cursor:pointer;touch-action:manipulation}',
        '.gp-pg-num{min-width:44px;padding:0 10px}.gp-pg-num.cur,.gp-pg-num[aria-current="page"]{background:#FFD814;border-color:#FFD814;cursor:default}',
        '.gp-pg[disabled]{opacity:.38;cursor:not-allowed;background:#f5f5f5;color:#8a8f8f}',
        '.gp-pg-nums{display:flex;flex-wrap:wrap;gap:6px}.gp-pg-info{font-weight:700;color:#0F1111;padding:0 4px}.gp-pg-info b{color:#B12704}.gp-pg-total{font-size:12px}',
        '@media(max-width:759px){.gp-pager{gap:6px}.gp-pg{padding:0 12px;font-size:13px}.gp-pg-info{flex-basis:100%;text-align:center;order:-1}}',
        '@media(min-width:760px){#gp-grid{grid-template-columns:repeat(4,1fr);gap:16px}}',
        '.gp-card{background:#fff;border:1px solid #e3e6e6;border-radius:10px;overflow:hidden;display:flex;flex-direction:column}',
        '.gp-card:hover{box-shadow:0 4px 14px rgba(0,0,0,.12)}',
        '.gp-imw{padding:10px;position:relative}.gp-card .im{width:100%;aspect-ratio:1/1;object-fit:contain;cursor:pointer}',
        '.gp-bd{padding:0 12px 12px;display:flex;flex-direction:column;gap:7px;flex:1}',
        '.gp-nm{width:100%;padding:0;border:0;background:none;text-align:left;font-size:13px;line-height:1.4;color:#0F1111;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:55px;cursor:pointer}.gp-nm:hover{text-decoration:underline;text-decoration-color:#B8860B;text-underline-offset:3px}',
        '.gp-pr{color:#B12704;font-weight:800;font-size:19px}.gp-pr small{font-size:11px;color:#565959;font-weight:600}',
        '.gp-dlv{font-size:11px;color:#007600}',
        '.gp-brief{font-size:11.5px;color:#B12704;background:#FFF6E5;border:1px solid #FFE8B3;border-radius:6px;padding:4px 8px;margin:-2px 0 0;line-height:1.4;display:none}',
        '.gp-brief.on{display:block}',
        '.gp-row{display:flex;align-items:center;gap:8px;margin-top:auto}',
        '.gp-qty{display:flex;align-items:center;border:1px solid #d5d9d9;border-radius:8px}',
        '.gp-qty button{width:30px;height:34px;border:0;background:#f7f8f8;font-size:17px;font-weight:700;color:#0F1111;cursor:pointer}',
        '.gp-qty .n{width:42px;height:34px;text-align:center;font-size:14px;font-weight:700;border:0;border-left:1px solid #d5d9d9;border-right:1px solid #d5d9d9;background:#fff;color:#0F1111;-moz-appearance:textfield;outline:none;padding:0}',
        '.gp-qty .n::-webkit-outer-spin-button,.gp-qty .n::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}',
        '.gp-qty .n:focus{background:#FFF9E6}',
        /* 數字輪彈窗(1~500橫滑選) */
        '#gp-wheel{position:fixed;left:0;right:0;bottom:0;z-index:10001;background:#fff;border-top:1px solid #e3e6e6;box-shadow:0 -8px 22px rgba(0,0,0,.18);transform:translateY(100%);transition:transform .22s ease;padding:12px 0 14px}',
        '#gp-wheel.on{transform:translateY(0)}',
        '#gp-wheel-bd{display:none;position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.35)}#gp-wheel-bd.on{display:block}',
        '#gp-wheel-hd{display:flex;align-items:center;justify-content:space-between;padding:0 16px 10px}',
        '#gp-wheel-hd .t{font-size:14px;font-weight:800;color:#0F1111}',
        '#gp-wheel-hd .x{background:none;border:0;font-size:22px;line-height:1;color:#565959;cursor:pointer;padding:0 6px}',
        '#gp-wheel-strip{display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;padding:6px 12px 4px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:thin}',
        '#gp-wheel-strip::-webkit-scrollbar{height:6px}#gp-wheel-strip::-webkit-scrollbar-thumb{background:#d5d9d9;border-radius:3px}',
        '#gp-wheel-strip .w{flex:0 0 auto;min-width:48px;height:46px;display:flex;align-items:center;justify-content:center;border:1px solid #e3e6e6;border-radius:10px;background:#fff;font-size:17px;font-weight:800;color:#0F1111;cursor:pointer;scroll-snap-align:center}',
        '#gp-wheel-strip .w:hover{background:#FFF9E6}',
        '#gp-wheel-strip .w.cur{background:#FFD814;border-color:#FFD814}',
        '#gp-wheel-hint{font-size:11.5px;color:#565959;text-align:center;margin-top:4px}',
        '.gp-add{flex:1;height:36px;border:0;border-radius:18px;background:#FFD814;color:#0F1111;font-weight:700;font-size:13px;cursor:pointer}',
        '.gp-add.added{background:#e7f6e7;color:#007600;border:1px solid #b6e0b6}',
        '#gp-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9000;background:#FFD814;color:#0F1111;font-weight:800;font-size:15px;padding:13px 26px;border-radius:28px;box-shadow:0 8px 24px rgba(0,0,0,.28);border:0;cursor:pointer;display:flex;gap:10px;align-items:center}',
        '#gp-bar .c{background:#B12704;color:#fff;border-radius:20px;padding:2px 10px;font-size:13px}',
        '#gp-lb{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}#gp-lb img{max-width:96%;max-height:92%;object-fit:contain;background:#fff;border-radius:8px}',
        /* 點商品名稱/圖片的完整詳情 */
        'body.gpd-open{overflow:hidden!important}#gp-detail[hidden]{display:none!important}#gp-detail{position:fixed;inset:0;z-index:10030;display:grid;place-items:center;padding:24px;font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif}',
        '.gpd-backdrop{position:absolute;inset:0;background:rgba(25,19,15,.7);backdrop-filter:blur(6px)}.gpd-dialog{position:relative;z-index:1;width:min(1120px,96vw);max-height:92vh;overflow:auto;background:#fff;border-radius:24px;box-shadow:0 22px 70px rgba(63,42,24,.28)}',
        '.gpd-close{position:absolute;right:17px;top:15px;z-index:5;width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.96);box-shadow:0 2px 14px rgba(0,0,0,.18);font-size:28px;line-height:1;cursor:pointer}.gpd-loading,.gpd-error{padding:90px 30px;text-align:center}.gpd-error p{color:#766e68}.gpd-original{display:inline-block;padding:12px 22px;border-radius:999px;background:#232F3E;color:#fff!important;text-decoration:none;font-weight:800}',
        '.gpd-content{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(390px,.96fr)}.gpd-gallery{padding:28px;background:#FBF6EF;min-width:0}.gpd-stage{position:relative;display:grid;place-items:center;overflow:hidden;background:#fff;border-radius:17px;border:1px solid #EADFD3}.gpd-stage>img{display:block;width:100%;height:auto;max-height:72vh;object-fit:contain}',
        '.gpd-arrow{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border:0;border-radius:50%;background:#fff;box-shadow:0 3px 15px rgba(0,0,0,.22);font-size:30px;line-height:1;cursor:pointer}.gpd-arrow.prev{left:13px}.gpd-arrow.next{right:13px}.gpd-count{position:absolute;right:12px;bottom:12px;padding:6px 10px;border-radius:999px;background:rgba(34,28,23,.72);color:#fff;font-size:12px}.gpd-thumbs{display:flex;gap:10px;margin-top:13px;overflow-x:auto}.gpd-thumb{flex:0 0 72px;width:72px;height:58px;padding:2px;border:2px solid transparent;border-radius:10px;background:#fff;cursor:pointer}.gpd-thumb.active{border-color:#B98938}.gpd-thumb img{width:100%;height:100%;object-fit:cover;border-radius:6px}',
        '.gpd-info{padding:54px 44px 42px;color:#2D2926}.gpd-title-row{display:flex;gap:20px;justify-content:space-between;align-items:flex-start}.gpd-eye{display:inline-block;margin-bottom:11px;color:#825D24;font-size:12px;font-weight:800;letter-spacing:.1em}.gpd-info h2{margin:0;font-size:27px;line-height:1.45;font-family:Georgia,"Noto Serif TC",serif}.gpd-track{position:relative!important;top:auto!important;right:auto!important;flex:0 0 74px;width:74px!important;height:66px!important;border-radius:14px!important;display:flex!important;flex-direction:column;gap:2px}.gpd-track span{line-height:1}.gpd-track small{font-size:11px;color:#565959}.gpd-track:before{display:none}',
        '.gpd-meta{margin:28px 0 0;border-top:1px solid #EADFD3}.gpd-meta>div{display:grid;grid-template-columns:92px 1fr;gap:12px;padding:14px 0;border-bottom:1px solid #EADFD3}.gpd-meta dt{color:#766E68;font-size:13px}.gpd-meta dd{margin:0;font-size:14px}.gpd-meta code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:#F6F2ED;padding:4px 7px;border-radius:5px}.gpd-desc{margin-top:30px}.gpd-desc h3{margin:0 0 16px;font-size:18px}.gpd-desc h3:after{content:"";display:block;width:38px;height:3px;margin-top:9px;background:#B98938}.gpd-desc strong{font-size:14px;line-height:1.7}.gpd-desc p{font-size:14px;line-height:1.7}.gpd-continue{width:100%;margin-top:22px;padding:13px;border:1px solid #2D2926;border-radius:999px;background:#fff;color:#2D2926;font-weight:800;cursor:pointer}',
        '@media(max-width:760px){#gp-detail{padding:0;place-items:stretch}.gpd-dialog{width:100vw;max-height:100dvh;border-radius:0}.gpd-content{display:block}.gpd-gallery{padding:0}.gpd-stage{border:0;border-radius:0;touch-action:pan-y}.gpd-stage>img{width:100%;height:auto;max-height:none;object-fit:contain}.gpd-thumbs{padding:0 14px 12px;margin:0}.gpd-thumb{flex-basis:61px;width:61px;height:50px}.gpd-info{padding:25px 20px calc(28px + env(safe-area-inset-bottom))}.gpd-info h2{font-size:21px}.gpd-track{flex-basis:66px;width:66px!important}.gpd-meta>div{grid-template-columns:78px 1fr}.gpd-close{position:fixed;right:13px;top:calc(11px + env(safe-area-inset-top))}.gpd-continue{position:sticky;bottom:10px;background:#2D2926;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.28)}}',
        /* 搜尋列 */
        '.gp-search{display:flex;align-items:center;gap:8px;padding:10px 0 6px;position:relative}',
        '.gp-search .gps-ic{position:absolute;left:12px;font-size:15px;font-style:normal;pointer-events:none}',
        '.gp-search input{flex:1;height:42px;border:1px solid #d5d9d9;border-radius:22px;padding:0 14px 0 36px;font-size:15px;outline:none;background:#fff;color:#0F1111}',
        '.gp-search input:focus{border-color:#FFB100;box-shadow:0 0 0 3px rgba(255,200,0,.18)}',
        '.gp-search #gp-kw-go{height:42px;padding:0 20px;border:0;border-radius:22px;background:#FFD814;color:#0F1111;font-weight:800;font-size:14px;cursor:pointer;flex:0 0 auto}',
        '.gp-search .gp-kw-clear{flex:0 0 auto;width:34px;height:42px;display:flex;align-items:center;justify-content:center;color:#888;text-decoration:none;font-size:16px}',
        '.gp-kw-tip{font-size:13px;color:#565959;padding:2px 2px 0}',
        /* 分類導覽列 */
        '.gc-nav{background:#fff;border-bottom:1px solid #eee;margin:0 -12px}',
        '.gc-mainrow,.gc-subrow{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;-webkit-overflow-scrolling:touch;cursor:grab;user-select:none;-webkit-user-select:none;scroll-behavior:auto}',
        '.gc-mainrow::-webkit-scrollbar,.gc-subrow::-webkit-scrollbar{height:0}',
        '.gc-m{flex:0 0 auto;padding:8px 15px;border-radius:20px;background:#f1f3f3;color:#0F1111!important;text-decoration:none;font-size:13.5px;font-weight:800;white-space:nowrap}',
        '.gc-m.on{background:#232F3E;color:#fff!important}',
        '.gc-m.gc-virtual{background:#FFF4E0;color:#B12704!important;border:1px dashed #FFB100}',
        '.gc-m.gc-virtual.on{background:#B12704;color:#fff!important;border-color:#B12704}',
        '.gc-subrow{border-top:1px solid #f3f3f3;background:#FAFAFA;padding-top:8px;padding-bottom:8px}',
        '.gc-subselect{display:none}',
        '.gc-s{flex:0 0 auto;padding:6px 12px;border-radius:16px;background:#fff;border:1px solid #e3e6e6;color:#565959!important;text-decoration:none;font-size:12.5px;white-space:nowrap}',
        '.gc-s.on{background:#FFD814;color:#0F1111!important;border-color:#FFD814;font-weight:700}',
        '.gc-s i{font-style:normal;color:#B12704;font-size:10px}',
        '.gc-nav.gc-mobile .gc-subselect{display:flex;align-items:center;gap:9px;padding:9px 12px;background:#FAFAFA;border-top:1px solid #f3f3f3}.gc-nav.gc-mobile .gc-subselect span{flex:0 0 auto;font-size:12px;font-weight:800;color:#565959}.gc-nav.gc-mobile .gc-subselect select{display:block!important;min-width:0;flex:1;height:40px;border:1px solid #D5D9D9;border-radius:10px;background:#fff;color:#0F1111;padding:0 34px 0 11px;font-size:14px;font-weight:700}.gc-nav.gc-mobile .gc-subrow{display:none!important}',
        '@media(max-width:759px){.gc-subselect{display:flex;align-items:center;gap:9px;padding:9px 12px;background:#FAFAFA;border-top:1px solid #f3f3f3}.gc-subselect span{flex:0 0 auto;font-size:12px;font-weight:800;color:#565959}.gc-subselect select{display:block!important;min-width:0;flex:1;height:40px;border:1px solid #D5D9D9;border-radius:10px;background:#fff;color:#0F1111;padding:0 34px 0 11px;font-size:14px;font-weight:700}.gc-subrow{display:none!important}}'
      ].join('');
      document.head.appendChild(css);
    }
    // 隱藏所有原生商品清單(plist_tb 真清單 + plist_tb{數字}推薦區)，保留標題/排序/分頁
    gpHideNativeProductLists();
    var cont = productContainer();
    // 結構
    var mw = document.getElementById('main_width');
    var wrap = document.createElement('div'); wrap.id = 'gp-wrap';
    wrap.innerHTML =
      gpSearchBar() + gpCatNav(liveCats) +
      '<div id="gp-head"><div class="t">精選商品</div><div class="s">' + (gpFilter && gpFilter.length > 1 ? '多關鍵字結果已合併顯示，不需要使用原生頁碼' : '選分類看主題 ・ 點商品名稱或照片看詳情 ・ 選數量加入 ・ 總結帳一次結帳（換頁按上下方的頁碼，手機也可在商品區左右滑）') + '</div><div id="gp-search-status" aria-live="polite"></div></div><div id="gp-pager-top"></div><div id="gp-grid"></div><div id="gp-pager-bottom"></div>';
    if (mw && mw.parentNode) mw.parentNode.insertBefore(wrap, mw); else document.body.appendChild(wrap);
    var bar = document.createElement('button'); bar.id = 'gp-bar'; bar.type = 'button';
    bar.innerHTML = '🛒 總結帳 <span class="c" id="gp-cnt">0</span> 件'; document.body.appendChild(bar);
    var lb = document.createElement('div'); lb.id = 'gp-lb'; lb.innerHTML = '<img>'; document.body.appendChild(lb);
    lb.addEventListener('click', function () { lb.style.display = 'none'; });
    bar.addEventListener('click', function () { try { if (typeof to_mycar1 === 'function') to_mycar1(); } catch (e) {} });

    // 數字輪(1~500 橫滑選)
    var wheelBd = document.createElement('div'); wheelBd.id = 'gp-wheel-bd';
    var wheel = document.createElement('div'); wheel.id = 'gp-wheel';
    wheel.innerHTML = '<div id="gp-wheel-hd"><div class="t">選數量</div><button class="x" type="button" aria-label="關閉">✕</button></div><div id="gp-wheel-strip"></div><div id="gp-wheel-hint">橫向滑動 → 點數字選取</div>';
    document.body.appendChild(wheelBd); document.body.appendChild(wheel);
    var wheelTarget = null; // 目前在編輯的 input.n
    function wheelClose() { wheel.classList.remove('on'); wheelBd.classList.remove('on'); wheelTarget = null; }
    wheelBd.addEventListener('click', wheelClose);
    wheel.querySelector('.x').addEventListener('click', wheelClose);
    function wheelOpen(input) {
      wheelTarget = input;
      var card = input.closest('.gp-card'); var psn = card ? card.getAttribute('data-psn') : '';
      var strip = document.getElementById('gp-wheel-strip');
      function render(rule) {
        var min = rule ? rule.min : 1, step = rule ? rule.step : 1;
        var cur = Math.max(min, +input.value || min);
        var html = ''; var count = 0;
        for (var v = min; v <= 999 && count < 500; v += step, count++) {
          html += '<div class="w' + (v === cur ? ' cur' : '') + '" data-v="' + v + '">' + v + '</div>';
        }
        strip.innerHTML = html;
        var hint = document.getElementById('gp-wheel-hint');
        if (hint) hint.textContent = step > 1 ? ('此商品 ' + step + ' 個一組 ・ 橫滑選數量') : '橫向滑動 → 點數字選取';
        setTimeout(function () {
          var c = strip.querySelector('.w.cur');
          if (c) strip.scrollLeft = c.offsetLeft - (strip.clientWidth / 2) + (c.offsetWidth / 2);
        }, 30);
      }
      strip.innerHTML = '<div style="padding:18px;color:#888;font-size:13px;">載入中…</div>';
      wheelBd.classList.add('on'); wheel.classList.add('on');
      if (psn) gpFetchRule(psn).then(render); else render(null);
    }
    document.getElementById('gp-wheel-strip').addEventListener('click', function (e) {
      var w = e.target.closest('.w'); if (!w || !wheelTarget) return;
      var v = +w.getAttribute('data-v'); wheelTarget.value = v;
      wheelClose();
    });

    function clampQty(v) { v = parseInt(v, 10); if (isNaN(v) || v < 1) v = 1; if (v > 500) v = 500; return v; }

    // 事件委派
    wrap.addEventListener('click', function (e) {
      var track = e.target.closest('.gp-track');
      if (track) { e.preventDefault(); e.stopPropagation(); gpToggleTracking(track.getAttribute('data-psn'), track); return; }
      var card = e.target.closest('.gp-card'); if (!card) return;
      var detailTrigger = e.target.closest('.gp-nm,.im');
      if (detailTrigger) {
        gpOpenDetail(card.getAttribute('data-psn'), { name: (card.querySelector('.gp-nm') || {}).textContent || '', img: (card.querySelector('.im') || {}).src || '', brief: (card.querySelector('.gp-brief') || {}).textContent || '' }, detailTrigger); return;
      }
      var n = card.querySelector('.n');
      if (e.target.classList.contains('inc') || e.target.classList.contains('dec')) {
        var psn1 = card.getAttribute('data-psn'), dir = e.target.classList.contains('inc') ? 1 : -1;
        gpFetchRule(psn1).then(function (rule) {
          gpApplyBriefToCard(card, rule);
          var step = rule.step || 1, min = rule.min || 1;
          var cur = +n.value || min, next;
          if (cur < min) next = min; // 還沒到最低門檻 → +/- 都先到 min
          else {
            var off = (cur - min) % step;
            if (off !== 0) next = dir > 0 ? (cur - off + step) : (cur - off); // 不在序列上先吸附
            else next = cur + dir * step;
          }
          if (next < min) next = min;
          n.value = clampQty(next);
        });
        return;
      }
      if (e.target === n) { wheelOpen(n); return; } // 點數字 → 開輪
      if (e.target.classList.contains('gp-add')) {
        var btn = e.target; if (btn.disabled) return;
        var psn = card.getAttribute('data-psn');
        var qty = clampQty(n.value || 1);
        // 若已知規則(用戶碰過數量)且需倍數 → 順手吸附到合法值，不阻擋、不詢問
        var cr = gpRules[psn];
        if (cr && cr.step > 1) { qty = gpRoundQty(qty, cr); n.value = qty; }
        // 直接加入：mycar_bk 對所有商品都有效(即使前台沒渲染訂購鈕)，不再判詢價
        ensureBuyct(qty);
        try { if (typeof mycar_bk === 'function') { mycar_bk(psn); if (typeof clear_buyTxt === 'function') setTimeout(clear_buyTxt, 900); } } catch (er) {}
        var origTxt = '加入購物車';
        btn.classList.add('added'); btn.textContent = '✓ 已加入 ' + qty + ' 件';
        setTimeout(function () { btn.classList.remove('added'); btn.textContent = origTxt; }, 1500);
        setTimeout(gpSyncCount, 1200);
      }
    });
    // 搜尋：Enter 或按鈕 → 在分類內客戶端 AND 過濾；不在分類內走 Shop2000 原生搜尋
    wrap.addEventListener('keydown', function (e) { if (e.target.id === 'gp-kw' && e.key === 'Enter') { e.preventDefault(); gpDoSearch(); } });
    wrap.addEventListener('click', function (e) {
      if (e.target.id === 'gp-kw-go') gpDoSearch();
      else if (e.target.id === 'gp-kw-clear-btn') {
        e.preventDefault();
        gpFilter = null;
        var inp = document.getElementById('gp-kw'); if (inp) inp.value = '';
        var m = location.pathname.match(/\/product\/(\d+)(?:\/(\d+))?/);
        if (location.search) location.href = m ? location.pathname : '/product';
        else { renderPrettyGrid(gatherProducts()); refreshSearchBar(); }
      }
    });
    // 手打數字後立刻規格化(失焦/按Enter)
    wrap.addEventListener('change', function (e) { if (e.target.classList.contains('n')) e.target.value = clampQty(e.target.value); });
    wrap.addEventListener('keydown', function (e) { if (e.target.classList.contains('n') && e.key === 'Enter') { e.target.value = clampQty(e.target.value); e.target.blur(); } });
    gpAllItems = items.slice();
    gpSearchComplete = !gpFilter;
    if (gpFilter && gpFilter.length > 1) {
      [].forEach.call(document.querySelectorAll('[to_p]'), function (el) { var p = el.closest('ul,ol,table,div'); if (p) p.style.setProperty('display', 'none', 'important'); });
    }
    renderPrettyGrid(items);
    // ISSUE-203 頂／底分頁列 + 手機左右滑頁（皆走 gpGoNativePage → 原生 li[to_p] click）
    gpRenderPagers();
    gpAttachPagerClicks(wrap);
    gpAttachListSwipe(wrap, function (n, state) { gpGoNativePage(n, state); });
    gpScrollToListTop();
    // 多關鍵字搜尋（gpFilter 超過1個字）→ 背景把原生其餘分頁也抓回來合併過濾，避免漏掉不在第1頁的商品
    if (gpFilter) {
      gpExpandMultiPage(items);
    }
    // 桌面拖曳橫向滾動分類列（Windows 無觸控滑修補）
    [].forEach.call(wrap.querySelectorAll('.gc-mainrow, .gc-subrow'), attachDragScroll);
    setInterval(gpSyncCount, 1500);
    // 不再做卡片預抓/捲動補抓（被 Shop2000 速率限制擋住）；brief 改為使用者按 +/- 或加入時順手抓單筆
    // #plist_tb(真正商品清單)常晚於推薦區載入/換頁也會換 → 觀察整個 #main_width，
    // 一變動就重新隱藏原生清單 + 用 #plist_tb 重建格子。(#gp-wrap 在 #main_width 外，不會觸發迴圈)
    var watch = document.getElementById('main_width') || document.body;
    var t; var obs = new MutationObserver(function () {
      clearTimeout(t); t = setTimeout(function () {
        gpHideNativeProductLists();
        var it = gatherProducts();
        if (it.length) { gpMergeItems(gpAllItems, it); renderPrettyGrid(gpAllItems); }
        gpRenderPagers(); // ISSUE-203 原生分頁列可能晚載／換頁後重畫
      }, 300);
    });
    try { obs.observe(watch, { childList: true, subtree: true }); } catch (e) {}
  }
  function tryPrettyList() {
    // 商品(img.pimg)常較晚載入，輪詢最多 ~8 秒
    var tries = 0;
    var iv = setInterval(function () {
      if (document.getElementById('gp-wrap')) { clearInterval(iv); return; }
      var hasQuery = /[?&](kw|gpq)=/.test(location.search);
      var noResult = /查無商品/.test((document.body && document.body.innerText) || '');
      var pimgCount = (document.getElementById('plist_tb') || document).querySelectorAll('img.pimg').length;
      if (pimgCount >= 4 || (hasQuery && noResult)) {
        clearInterval(iv);
        gpDiag('try-pretty-list', { pimgCount: pimgCount, hasQuery: hasQuery, noResult: noResult, tries: tries });
        gpResolveLiveCats().then(function (liveCats) { if (!document.getElementById('gp-wrap')) buildPrettyList(liveCats); });
      }
      else if (tries++ > 16) {
        clearInterval(iv);
        gpDiag('try-pretty-list-timeout', { pimgCount: pimgCount, hasQuery: hasQuery, noResult: noResult });
      }
    }, 500);
  }

  // 商品頁通用頂部會員列：未登入也能看到首頁/查訂單/會員登入入口（不依賴有沒有商品）
  function buildProductTopbar() {
    if (document.getElementById('gp-topbar')) return;
    var mw = document.getElementById('main_width');
    if (!mw || !mw.parentNode) return;
    var bar = document.createElement('div');
    bar.id = 'gp-topbar';
    bar.innerHTML =
      '<a class="tb-home" href="https://grand.shop2000.com.tw/">🏠 首頁</a>' +
      '<a href="' + ORDER + '">📋 查訂單</a>' +
      '<a href="/member/my_box">♡ 追蹤清單</a>' +
      '<a href="' + LOGIN + '">👤 會員登入 ／ 加入會員</a>';
    mw.parentNode.insertBefore(bar, mw);
  }

  // 登入／忘記密碼彈窗（iframe 疊在本頁）：表單仍由 Shop2000 處理，外觀由 GRAND 皮膚統一。
  // （vdir 空→裸頁「帳號格式錯誤」；vdir=grand→404 page），所以登入一律留在本頁，
  // 由皮膚輪詢偵測登入成功後自動刷新。
  function styleGrandMemberFrame(frame) {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.head || !doc.body) return;
      var isForgot = /\/forgetpw(?:[/?#]|$)/i.test(frame.contentWindow.location.pathname);
      var title = document.getElementById('gp-login-title');
      var forgot = document.getElementById('gp-login-forgot');
      var hint = document.getElementById('gp-login-hint');
      if (title) title.textContent = isForgot ? '找回會員密碼' : '會員登入';
      if (forgot) forgot.textContent = isForgot ? '← 返回會員登入' : '忘記密碼？';
      if (hint) hint.textContent = isForgot ? '密碼會由 Shop2000 寄到會員登記的 Email。' : '登入成功後，本頁會自動更新顯示商品。';
      frame.style.height = isForgot ? '380px' : '300px';
      if (!doc.getElementById('grand-member-frame-css')) {
        var css = doc.createElement('style');
        css.id = 'grand-member-frame-css';
        css.textContent = [
          ':root{color-scheme:light}',
          'html,body{margin:0!important;padding:0!important;background:#fffaf5!important;color:#2b201a!important;font-family:-apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif!important}',
          'body{box-sizing:border-box;min-height:250px;padding:18px 20px!important;text-align:left!important}',
          'body>center{display:block!important;text-align:left!important}',
          'body br:first-child{display:none}',
          'table{width:100%!important;margin:0!important;border-collapse:collapse!important}',
          'td{display:block!important;width:100%!important;padding:0!important;color:#2b201a!important}',
          'div[style*="text-shadow"]{text-shadow:none!important;color:#5f5148!important;font-size:13px!important;font-weight:700!important;margin:12px 0 6px!important}',
          'input[type=text],input[type=email],input[type=password]{box-sizing:border-box!important;width:100%!important;height:44px!important;margin:0!important;padding:9px 11px!important;border:1px solid #ddcdbf!important;border-radius:10px!important;background:#fff!important;color:#2b201a!important;font-size:16px!important;outline:none!important}',
          'input[type=text]:focus,input[type=email]:focus,input[type=password]:focus{border-color:#cda349!important;box-shadow:0 0 0 3px rgba(205,163,73,.16)!important}',
          '.bt_blue,.bt13,input[type=submit]{box-sizing:border-box!important;display:block!important;width:100%!important;height:44px!important;margin:14px 0 0!important;padding:11px 16px!important;border:0!important;border-radius:11px!important;background:linear-gradient(135deg,#ff6a3d,#ff4f27)!important;color:#fff!important;font-size:15px!important;font-weight:800!important;text-align:center!important;cursor:pointer!important;box-shadow:0 5px 14px rgba(255,91,46,.22)!important}',
          '.A_add2{color:#8a6a2f!important;font-size:13px!important;text-decoration:none!important;cursor:pointer!important}',
          '.pt15{font-size:20px!important;font-weight:900!important;text-align:center!important;color:#2b201a!important;margin:2px 0 18px!important}',
          '.txtl{width:100%!important;line-height:1.55!important;color:#5f5148!important;font-size:13px!important}',
          '.txtl input[name=EmailorMobi]{display:block!important;margin-top:7px!important}',
          '.txtl div{margin-top:14px!important}',
          '.txtl input[name=num_code]{display:inline-block!important;width:112px!important;margin:7px 8px 0 0!important}',
          '.txtl img{height:32px!important;width:auto!important;vertical-align:middle!important;border-radius:5px!important}',
          '.pt9{font-size:12px!important;line-height:1.6!important;color:#796b61!important;text-align:center!important}',
          '#bg,#saving{font-family:inherit!important}'
        ].join('');
        doc.head.appendChild(css);
      }
      if (!isForgot) {
        var nativeForgot = doc.querySelector('.A_add2');
        if (nativeForgot) nativeForgot.style.display = 'none';
      }
      // 原生「加入會員」鈕（第二個 .A_add2）跳相對網址 'grand/member' → 解析成 /grand/member → 404（ISSUE-137）。
      // 皮膚不會被注入這個 iframe 內頁，所以改不了原始碼，改由外層同源存取把它的目的地校正成完整會員頁網址。
      var nativeJoin = doc.querySelector('.A_add2[onclick*="grand/member"]');
      if (nativeJoin) nativeJoin.setAttribute('onclick', "show_saving();top.location.href='" + MEMBER + "';");
    } catch (e) {}
  }

  function openLoginOverlay() {
    try {
      if (document.getElementById('gp-login-overlay')) return true;
      var ov = document.createElement('div');
      ov.id = 'gp-login-overlay';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(35,25,22,.62);backdrop-filter:blur(3px);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
      ov.innerHTML =
        '<div role="dialog" aria-modal="true" aria-labelledby="gp-login-title" style="position:relative;width:390px;max-width:100%;background:#fffaf5;border:1px solid rgba(205,163,73,.38);border-radius:20px;overflow:hidden;box-shadow:0 22px 60px rgba(20,12,9,.38);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:18px 20px 12px;background:linear-gradient(135deg,#2e1c24,#5a3028);color:#fff;">' +
        '<div><div style="font-size:11px;letter-spacing:2px;color:#e5c77f;font-weight:800;">GRAND 天倉</div><div id="gp-login-title" style="font-size:20px;font-weight:900;margin-top:3px;">會員登入</div></div>' +
        '<button id="gp-login-close" type="button" aria-label="關閉" style="width:36px;height:36px;border:1px solid rgba(255,255,255,.25);border-radius:50%;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;font-size:20px;line-height:1;">✕</button></div>' +
        '<iframe id="gp-login-frame" title="會員登入表單" src="' + LOGIN + '" style="width:100%;height:300px;border:0;display:block;background:#fffaf5;"></iframe>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px 16px;border-top:1px solid #f0e4d8;background:#fff;">' +
        '<span id="gp-login-hint" style="font-size:12px;line-height:1.45;color:#75665d;">登入成功後，本頁會自動更新顯示商品。</span>' +
        '<button id="gp-login-forgot" type="button" style="flex:0 0 auto;border:0;background:none;color:#9a742d;font-size:13px;font-weight:800;cursor:pointer;padding:7px 0;">忘記密碼？</button></div></div>';
      document.body.appendChild(ov);
      document.getElementById('gp-login-close').onclick = function () { try { ov.parentNode.removeChild(ov); } catch (e) {} };
      var frame = document.getElementById('gp-login-frame');
      frame.onload = function () { styleGrandMemberFrame(frame); };
      document.getElementById('gp-login-forgot').onclick = function () {
        try {
          var forgot = /\/forgetpw(?:[/?#]|$)/i.test(frame.contentWindow.location.pathname);
          frame.src = forgot ? LOGIN : '/forgetpw';
        } catch (e) { frame.src = '/forgetpw'; }
      };
      ov.addEventListener('click', function (e) { if (e.target === ov) try { ov.parentNode.removeChild(ov); } catch (_) {} });
      // 已登入會員仍可手動打開此視窗，但不應被登入監看誤判後立刻刷新。
      if ((document.forms && document.forms['form_login_mem']) || document.getElementById('gp-permguide')) startLoginWatch();
      return true;
    } catch (e) { return false; }
  }

  // 每 2.5 秒重抓本頁，紅字消失＝已登入 → 自動刷新（最多 6 分鐘）
  function startLoginWatch() {
    if (window.__gpLoginWatch) return;
    var tries = 0;
    window.__gpLoginWatch = setInterval(function () {
      if (++tries > 144) { clearInterval(window.__gpLoginWatch); window.__gpLoginWatch = null; return; }
      fetch(location.href, { credentials: 'same-origin', cache: 'no-store' })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          // 訪客頁即使沒有權限紅字，仍會含原生登入表單；兩者都消失才算真的登入完成。
          if (t.indexOf('form_login_mem') === -1 && t.indexOf('本分類需有權限方能瀏覽') === -1) {
            clearInterval(window.__gpLoginWatch); window.__gpLoginWatch = null;
            location.reload();
          }
        })
        .catch(function () {});
    }, 2500);
  }

  // 未登入撞到「本分類需有權限方能瀏覽」紅字死路 → 插入會員引導區（手機電腦通用）
  function buildPermissionGuide() {
    if (document.getElementById('gp-permguide')) return;
    var nodata = null;
    var cands = document.querySelectorAll('div.nodata');
    for (var i = 0; i < cands.length; i++) {
      if (cands[i].textContent.indexOf('本分類需有權限方能瀏覽') > -1) { nodata = cands[i]; break; }
    }
    if (!nodata) return;
    var guide = document.createElement('div');
    guide.id = 'gp-permguide';
    guide.style.cssText = 'max-width:420px;margin:18px auto 24px auto;padding:20px 16px;background:#fff8f0;border:1px solid #e8d9c5;border-radius:12px;text-align:center;font-size:15px;line-height:1.7;color:#333;';
    guide.innerHTML =
      '<div style="font-size:17px;font-weight:bold;margin-bottom:6px;">🔒 本站商品限會員瀏覽</div>' +
      '<div style="margin-bottom:14px;">加入會員（免費）並登入後，即可瀏覽全部商品與會員價</div>' +
      '<a href="' + MEMBER + '" style="display:inline-block;margin:4px 6px;padding:12px 22px;background:#e8590c;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold;">➕ 加入會員</a>' +
      '<a href="' + LOGIN + '" id="gp-permguide-login" style="display:inline-block;margin:4px 6px;padding:12px 22px;background:#1c7ed6;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold;">👤 會員登入</a>' +
      '<div style="margin-top:12px;font-size:13px;color:#888;">有問題請加 LINE 詢問 <a href="' + LINE + '" style="color:#2f9e44;font-weight:bold;">@562spzag</a></div>';
    nodata.parentNode.insertBefore(guide, nodata.nextSibling);
    // 登入不離開本頁：開 iframe 彈窗，皮膚偵測登入成功後自動刷新
    try {
      var loginBtn = document.getElementById('gp-permguide-login');
      loginBtn.addEventListener('click', function (e) {
        if (openLoginOverlay()) { e.preventDefault(); return; }
        // 彈窗失敗才退回獨立頁，並留票根讓登入後有機會回來
        try { localStorage.setItem('grand_return_to', JSON.stringify({ url: location.pathname + location.search, ts: Date.now() })); } catch (er) {}
      });
    } catch (e) {}
  }

  // 登入回程：mem_login_pop 獨立頁不載皮膚，http_ref 帶不進去；
  // 改用 localStorage 票根，登入後落回首頁(/)時自動彈回原商品頁。只跳一次、10 分鐘過期。
  function applyReturnTicket() {
    try {
      var raw = localStorage.getItem('grand_return_to');
      if (!raw) return;
      var t = JSON.parse(raw);
      var fresh = t && t.url && t.url.charAt(0) === '/' && (Date.now() - t.ts) < 10 * 60 * 1000;
      if (!fresh) { localStorage.removeItem('grand_return_to'); return; }
      if ((location.pathname === '/' || location.pathname === '/member/my_order') && t.url !== location.pathname) {
        localStorage.removeItem('grand_return_to');
        location.replace(t.url);
      }
    } catch (e) {}
  }

  function copyrightText() {
    return 'Copyright © ' + new Date().getFullYear() + ' 日本天倉. All Rights Reserved.';
  }

  // 頁尾「執行速度：x 秒 Powered by SHOP2000」→ 標準英文版權宣告
  function fixFooterCopyright() {
    var done = document.querySelector('[data-gh-copy]');
    if (done) return done;
    var lgs = document.getElementsByTagName('lg');
    for (var i = 0; i < lgs.length; i++) {
      if (lgs[i].textContent === '執行速度') {
        var line = lgs[i].parentNode;
        line.innerHTML = copyrightText();
        line.style.cssText += ';font-size:12px;color:#555;padding:10px 0;';
        line.setAttribute('data-gh-copy', '1');
        return line;
      }
    }
    return null;
  }

  // 每一頁最底都要有版權宣告。原生那行在首頁是藏在 main_width 裡（display:none）
  // 看不到，其他頁也可能整個沒有 —— 看不到就自己補一條在 body 最後。
  function ensureFooterCopyright() {
    var native = fixFooterCopyright();
    var own = document.getElementById('gh-copy');
    if (native && native.offsetParent !== null) {
      if (own && own.parentNode) own.parentNode.removeChild(own);
      return;
    }
    if (!own) {
      own = document.createElement('div');
      own.id = 'gh-copy';
      own.textContent = copyrightText();
      document.body.appendChild(own);
    } else if (own !== document.body.lastElementChild) {
      document.body.appendChild(own); // 別人又往 body 加東西時，維持在最底
    }
  }

  // 紅字與頁尾都可能較晚出現，輪詢 ~8 秒補上
  function watchGuideAndFooter() {
    buildPermissionGuide(); ensureFooterCopyright();
    var tries = 0;
    var iv = setInterval(function () {
      buildPermissionGuide(); ensureFooterCopyright();
      if (tries++ > 16) clearInterval(iv);
    }, 500);
  }

  function run() {
    initializeMemberCategoryCache();
    applyReturnTicket();
    ensureViewport();
    // 店長已登入 → 皮膚讓位，直接用舊系統管理（含工具列較晚載入，下方再輪詢補偵測）
    if (isBoss()) { bossStepAside(); return; }
    injectCSS();
    if (isHome()) buildLanding();
    else if (isProductListPage()) { buildProductTopbar(); gpWatchTrackingReturn(); tryPrettyList(); gpResumePendingTracking(); }
    else buildMemberPanel();
    buildAdminEntry();
    fixCart();
    enhanceMemberLogin();
    watchGuideAndFooter();
    // 店長工具列常較晚載入：偵測到就讓位（最多監看 ~8 秒）
    var tries = 0;
    var iv = setInterval(function () {
      if (isBoss()) { clearInterval(iv); bossStepAside(); }
      else if (tries++ > 10) clearInterval(iv);
    }, 800);
    // 從手機切到電腦版後，自動把店長登入框打開（接續 openAdmin 的旗標）
    try {
      if (sessionStorage.getItem('grand_open_admin') === '1' && document.getElementById('div_login')) {
        sessionStorage.removeItem('grand_open_admin');
        setTimeout(openAdmin, 400);
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
