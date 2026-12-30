-- Unify cottage furniture and direct crop purchases with town yard prices.
-- Existing owned items and marketplace listings are not modified.
do $m$
declare x record; d text;
begin
 for x in select * from (values
 ('private.town_yard_catalog_price(text,text)', '  ELSIF p_item_type = ''crop'' THEN
    RETURN CASE p_kind
      WHEN ''strawberry'' THEN 6 WHEN ''tomato'' THEN 8 WHEN ''carrot'' THEN 5
      WHEN ''blueberry'' THEN 11 WHEN ''sunflower'' THEN 12 WHEN ''pumpkin'' THEN 16
      WHEN ''nightpea'' THEN 35 WHEN ''moonmelon'' THEN 45
      ELSE NULL
    END;', '  ELSIF p_item_type = ''crop'' THEN
    RETURN (select s.price from private.town_yard_seed_spec(p_kind) s);'),
 ('public.tl86_buy_furniture(text,text)', 'select it.price, it.members_only into v_price', 'select CASE WHEN it.key IN (''sofa'',''bed'',''wardrobe'',''bookshelf'',''rug'',''chair'',''plant'',''piano'') THEN private.town_yard_catalog_price(''furniture'', it.key) ELSE it.price END, it.members_only into v_price'),
 ('public.tl86_catalog()', '''price'', it.price,', '''price'', CASE WHEN it.key IN (''sofa'',''bed'',''wardrobe'',''bookshelf'',''rug'',''chair'',''plant'',''piano'') THEN private.town_yard_catalog_price(''furniture'', it.key) ELSE it.price END,')
 ) as t(fn, old_text, new_text)
 loop
   d := pg_get_functiondef(x.fn::regprocedure);
   if position(x.new_text in d)>0 then continue; end if;
   if position(x.old_text in d)=0 then raise exception 'Unexpected definition: %',x.fn; end if;
   execute replace(d,x.old_text,x.new_text);
 end loop;
end $m$;
