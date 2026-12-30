-- Read-only shared shop catalog. Purchase charges remain unchanged.
create or replace function public.town_shop_prices()
returns jsonb language sql stable security definer set search_path = '' as $$
 select jsonb_build_object(
  'catalog', (
   select coalesce(jsonb_agg(jsonb_build_object(
     'type', c.typ, 'key', c.k, 'name', c.n,
     'growSec', case when c.typ='seed' then (select s.grow_sec from private.town_yard_seed_spec(c.k) s) else null end,
     'sell', case when c.typ='seed' then (select s.sell from private.town_yard_seed_spec(c.k) s) else null end,
     'yield', case when c.typ='seed' then (select s.yield_qty from private.town_yard_seed_spec(c.k) s) else null end,
     'price', case when c.typ='seed' then (select s.price from private.town_yard_seed_spec(c.k) s)
                   else private.town_yard_catalog_price(c.typ,c.k) end
   ) order by c.ord), '[]'::jsonb)
   from (select x.value->>0 as typ, x.value->>1 as k, x.value->>2 as n, x.ord from jsonb_array_elements('[["seed","strawberry","草莓"],["seed","tomato","番茄"],["seed","carrot","胡萝卜"],["seed","blueberry","蓝莓"],["seed","sunflower","向日葵"],["seed","pumpkin","南瓜"],["seed","nightpea","夜豌豆"],["seed","moonmelon","月瓜"],["furniture","sofa","云朵沙发"],["furniture","tv","小镇电视"],["furniture","table","圆木茶几"],["furniture","rug","海浪地毯"],["furniture","dining","餐桌椅"],["furniture","kitchen","小厨房"],["furniture","bed","午睡小床"],["furniture","wardrobe","衣柜"],["furniture","mirror","穿衣镜"],["furniture","bookshelf","单词书架"],["furniture","desk","学习书桌"],["furniture","chair","阅读椅"],["furniture","piano","小钢琴"],["furniture","plant","龟背竹"],["furniture","lamp","暖光落地灯"],["furniture","cattree","宠物爬架"],["furniture","toybox","宠物玩具箱"],["yard","bench","长椅"],["yard","swing","秋千"],["yard","picnic","野餐垫"],["yard","hammock","吊床"],["yard","bbq","烧烤架"],["yard","gazebo","凉亭"],["yard","fountain","小喷泉"],["yard","pool","泳池"],["yard","flowerbed","花坛"],["yard","wishtree","许愿树"],["yard","arch","花拱门"],["yard","tree-round","圆冠树"],["yard","tree-cherry","樱花树"],["yard","tree-palm","棕榈树"],["yard","yardlamp","庭院灯"],["yard","lights","灯串"],["yard","pethouse","宠物屋"],["yard","snowman","雪人"],["yard","pumpkin","南瓜灯"],["yard","teaset","花园茶座"],["yard","eggchair","吊篮椅"],["yard","tent","露营帐篷"],["yard","firepit","篝火石圈"],["yard","flowercart","鲜花推车"],["yard","birdbath","鸟浴池"],["yard","windmill","风车摆件"],["yard","stonelantern","日式石灯笼"],["yard","greenhouse","法式玻璃花房"],["yard","hottub","露天按摩温泉池"],["yard","marblefountain","天使雕像喷泉"],["yard","gardenbar","庭院香槟吧台"],["yard","cabana","度假纱幔躺床"],["yard","goldlamp","欧式镀金双头灯"]]'::jsonb) with ordinality as x(value,ord)) c
  ),
  'bundle', jsonb_build_object(
    'seeds',(select (regexp_match(pg_get_functiondef('public.town_buy(text)'::regprocedure), 'WHEN ''seeds'' THEN ([0-9]+)'))[1]::integer),
    'furniture',(select (regexp_match(pg_get_functiondef('public.town_buy(text)'::regprocedure), 'WHEN ''furniture'' THEN ([0-9]+)'))[1]::integer),
    'voucher',(select (regexp_match(pg_get_functiondef('public.town_buy(text)'::regprocedure), 'WHEN ''voucher'' THEN ([0-9]+)'))[1]::integer)),
  'feed',private.platform_pet_food_price('snack'),
  'meal',private.platform_pet_food_price('meal')
 );
$$;
revoke all on function public.town_shop_prices() from public;
grant execute on function public.town_shop_prices() to anon, authenticated, service_role;



DO $migration$
DECLARE d text;
BEGIN
 d := pg_get_functiondef('public.ci_get_town_details()'::regprocedure);
 IF position('public.town_shop_prices()' in d)=0 THEN
   IF position('''prices'', v_prices' in d)=0 THEN RAISE EXCEPTION 'Unexpected ci_get_town_details definition'; END IF;
   d := replace(d, '''prices'', v_prices', '''prices'', v_prices || public.town_shop_prices()');
   EXECUTE d;
 END IF;
END $migration$;

