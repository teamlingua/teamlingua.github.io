alter table public.wb_progress drop constraint wb_progress_book_check;
alter table public.wb_progress add constraint wb_progress_book_check check (book = any (array['daily'::text,'ielts'::text,'pte'::text,'nz'::text,'phrases'::text,'mine'::text]));

do $do$
declare d text;
begin
  d := pg_get_functiondef('public.wb_review'::regproc);
  if position('''daily'',''ielts'',''nz'',''phrases'',''mine''' in d) = 0 then
    raise exception 'unexpected wb_review definition';
  end if;
  execute replace(d, '''daily'',''ielts'',''nz'',''phrases'',''mine''', '''daily'',''ielts'',''pte'',''nz'',''phrases'',''mine''');
end $do$;
