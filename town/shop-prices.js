(function () {
  var pending = null;
  window.tlShopPricesData = null;
  window.tlLoadShopPrices = function (force) {
    if (!force && pending) return pending;
    var sb = window.sb || window.supabaseClient || (window.appState && window.appState.sb);
    if (!sb || typeof sb.rpc !== "function") return Promise.reject(new Error("no_supabase"));
    pending = Promise.resolve(sb.rpc("town_shop_prices", {})).then(function (r) {
      if (!r || r.error || !r.data || !Array.isArray(r.data.catalog)) throw (r && r.error) || new Error("price_unavailable");
      window.tlShopPricesData = r.data;
      window.dispatchEvent(new CustomEvent("tl-shop-prices", { detail: r.data }));
      return r.data;
    }).catch(function (e) {
      pending = null;
      window.tlShopPricesData = null;
      window.dispatchEvent(new CustomEvent("tl-shop-prices", { detail: null }));
      throw e;
    });
    return pending;
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  window.tlShopCatalogHTML = function (d, target) {
    if (!d) return '<p id="tlSharedShopCatalog">正在读取商店价格…</p>';
    var groups = [["seed", "种子"], ["furniture", "家具"], ["yard", "院子装饰"]];
    return '<div id="tlSharedShopCatalog">' + groups.map(function (g) {
      if (target && target !== g[0]) return "";
      return '<details style="margin:10px 0;padding:8px 0;border-top:1px solid #e5e7eb"><summary style="cursor:pointer;font-weight:700">' + g[1] + '价格</summary>' +
        d.catalog.filter(function (x) { return x.type === g[0]; }).map(function (x) {
          return '<div data-shop-type="' + esc(x.type) + '" data-shop-key="' + esc(x.key) + '" style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;font-size:14px"><span>' + esc(x.name) + '</span><b>' + esc(x.price) + ' 金币</b></div>';
        }).join("") + '</details>';
    }).join("") + '</div>';
  };
})();

