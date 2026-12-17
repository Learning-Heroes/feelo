-- Accounts from an OAuth provider (Google) bring no username in their metadata. Generate one so the
-- insert into public."user" stops failing. Email sign-ups still send theirs and keep it untouched.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Only an absent key means "no username": an empty or invalid one still fails the check, as before.
  v_username text := new.raw_user_meta_data ->> 'username';
  v_source text;
  v_base text;
  v_suffix integer := 0;
  v_constraint text;
begin
  if v_username is null then
    -- Base: the first of email local part, full name or name that normalises to 3+ characters
    -- (lowercase, runs outside [a-z0-9] become "_", no leading/trailing "_", at most 20). Else "user".
    v_base := 'user';
    foreach v_source in array array[
      split_part(new.email, '@', 1),
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    ] loop
      v_source := trim(both '_' from left(trim(both '_' from regexp_replace(lower(coalesce(v_source, '')), '[^a-z0-9]+', '_', 'g')), 20));
      if length(v_source) >= 3 then
        v_base := v_source;
        exit;
      end if;
    end loop;
  end if;

  -- With a generated username, a clash with the unique lower(username) index retries with _1, _2…,
  -- cutting the base so the result stays within 20. Catching the violation also covers two sign-ups
  -- racing for the same name. Any other violation (email, id) is raised as before.
  loop
    if v_base is not null then
      v_username := case
        when v_suffix = 0 then v_base
        else left(v_base, 20 - length(v_suffix::text) - 1) || '_' || v_suffix
      end;
    end if;
    begin
      insert into public."user" (id, username, email, country, language)
      values (
        new.id,
        v_username,
        new.email,
        new.raw_user_meta_data ->> 'country',
        new.raw_user_meta_data ->> 'language'
      );
      return new;
    exception when unique_violation then
      get stacked diagnostics v_constraint = constraint_name;
      if v_base is null or v_constraint is distinct from 'user_username_lower_idx' then
        raise;
      end if;
      v_suffix := v_suffix + 1;
    end;
  end loop;
end;
$$;

-- create or replace keeps the grants; restated so the function stays out of the API either way.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
