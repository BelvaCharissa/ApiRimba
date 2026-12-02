-- Setelah petugas mengonfirmasi janji bantuan, tahap berikutnya (Dalam perjalanan, Diterima posko,
-- Disalurkan) langsung diselesaikan otomatis dan masing-masing tercatat di riwayat, sehingga donatur
-- langsung melihat bantuannya sampai akhir. Batal tetap bisa dipilih. Jalankan SETELAH 0009.

create or replace function staff_set_pledge(p_id uuid, p_status text, p_note text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := _staff_role();
  v_note text := nullif(left(trim(coalesce(p_note, '')), 300), '');
  v_steps text[] := array['pledged', 'confirmed', 'sent', 'received', 'distributed'];
  v_from int;
  v_cur text;
  k int;
begin
  if v_role is null then raise exception 'officer_denied'; end if;
  if p_status not in ('pledged', 'confirmed', 'sent', 'received', 'distributed', 'cancelled') then raise exception 'bad_status'; end if;
  select status into v_cur from aid_pledges where id = p_id for update;
  if not found then return; end if;

  if p_status in ('pledged', 'cancelled') then
    update aid_pledges set status = p_status, status_at = now(), status_note = v_note where id = p_id;
    insert into aid_events (pledge_id, status, note, actor) values (p_id, p_status, v_note, auth.uid());
    return;
  end if;

  v_from := coalesce(array_position(v_steps, v_cur), 1) + 1;
  v_from := least(v_from, array_position(v_steps, p_status));
  for k in v_from .. 5 loop
    insert into aid_events (pledge_id, status, note, actor, at)
    values (p_id, v_steps[k], case when k = v_from then v_note end, auth.uid(), now() + make_interval(secs => k - v_from));
  end loop;
  update aid_pledges
     set status = 'distributed', status_at = now() + make_interval(secs => 5 - v_from), status_note = v_note
   where id = p_id;
end;
$$;
