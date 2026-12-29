-- Lets the signed-in person delete their own account, as Google Play and the App Store require.
-- Every table that points to auth.users deletes in cascade, so nothing of the person stays.
-- A new table with personal data must do the same.
create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  delete from auth.users where id = v_user;
end;
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
