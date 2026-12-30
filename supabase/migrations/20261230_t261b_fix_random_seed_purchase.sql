do $m$
declare d text;
begin
 d:=pg_get_functiondef('public.town_buy(text)'::regprocedure);
 execute replace(d,'insert into private.town_yard_seeds as ys(','insert into private.town_yard_seeds(');
end $m$;
