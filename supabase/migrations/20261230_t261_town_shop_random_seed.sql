alter table private.town_yard_seeds drop constraint town_yard_seeds_seed_key_check;
alter table private.town_yard_seeds add constraint town_yard_seeds_seed_key_check
 check (seed_key in ('strawberry','tomato','carrot','blueberry','sunflower','pumpkin','nightpea','moonmelon'));

do $m$
declare d text; p record;
begin
 d := pg_get_functiondef('public.town_buy(text)'::regprocedure);
 for p in select * from (values
  ('v_instance uuid;', 'v_instance uuid;
  v_seed text;'),
  ('WHEN ''seeds'' THEN 18', 'WHEN ''seeds'' THEN 15'),
  ('insert into private.town_yard_seeds(user_id, seed_key, qty)
    select v_uid, k, 1 from unnest(array[''strawberry'',''carrot'',''tomato'']) k',
   'v_seed := (array[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'',''nightpea'',''moonmelon''])[1 + floor(random() * 8)::integer];
    insert into private.town_yard_seeds as ys(user_id, seed_key, qty)
    values (v_uid, v_seed, 1)'),
  ('''seeds'' then jsonb_build_object(''strawberry'',1,''carrot'',1,''tomato'',1)',
   '''seeds'' then jsonb_build_object(v_seed,1)')
 ) as x(old_text,new_text)
 loop
   if position(p.old_text in d)=0 then raise exception 'Unexpected town_buy definition: %',p.old_text; end if;
   d := replace(d,p.old_text,p.new_text);
 end loop;
 execute d;

 d := pg_get_functiondef('public.town_shop_prices()'::regprocedure);
 if position('草莓+胡萝卜+番茄各1' in d)=0 then raise exception 'Unexpected town_shop_prices definition'; end if;
 execute replace(d,'草莓+胡萝卜+番茄各1','随机掉落1颗种子');
end $m$;
