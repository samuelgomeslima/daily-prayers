-- The app is now called Santificai-vos. Only the name changes in the answer of the bot.
create or replace function public.telegram_webhook(json)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_update jsonb := $1::jsonb;
  v_message jsonb := v_update -> 'message';
  v_chat bigint;
  v_text text;
  v_user uuid;
  v_reply text;
begin
  if not exists (
    select 1 from private.telegram_bot
     where webhook_secret =
       current_setting('request.headers', true)::json ->> 'x-telegram-bot-api-secret-token'
  ) then
    raise exception 'unknown caller' using errcode = '42501';
  end if;

  -- The person blocked the bot.
  if v_update #>> '{my_chat_member,new_chat_member,status}' = 'kicked' then
    delete from private.telegram_links
     where chat_id = (v_update #>> '{my_chat_member,chat,id}')::bigint;
    return '{}';
  end if;

  if v_message is null or v_message #>> '{chat,type}' is distinct from 'private' then
    return '{}';
  end if;

  v_chat := (v_message #>> '{chat,id}')::bigint;
  v_text := btrim(coalesce(v_message ->> 'text', ''));

  if v_text ~ '^/start [0-9a-f]{32}$' then
    delete from private.telegram_link_codes
     where code = substr(v_text, 8) and expires_at > now()
    returning user_id into v_user;

    if v_user is null then
      v_reply := 'Este link já foi usado ou expirou. Toque em Conectar Telegram de novo, nas '
        || 'Configurações do app.';
    else
      -- The conversation may have belonged to another account.
      delete from private.telegram_links where chat_id = v_chat;
      insert into private.telegram_links (user_id, chat_id) values (v_user, v_chat)
      on conflict (user_id) do update set chat_id = excluded.chat_id, linked_at = now();
      v_reply := 'Pronto! Este Telegram está conectado à sua conta do Santificai-vos. Vou escrever '
        || 'aqui quando completar um mês da última confissão registrada no app. '
        || 'Para não receber mais, envie /parar.';
    end if;
  elsif lower(v_text) in ('/parar', '/stop') then
    delete from private.telegram_links where chat_id = v_chat;
    v_reply := 'Certo, você não vai mais receber lembretes aqui. Para voltar, toque em Conectar '
      || 'Telegram nas Configurações do app.';
  else
    v_reply := 'Eu só envio o lembrete mensal de confissão. Para conectar sua conta, abra '
      || 'https://www.santificaivos.com.br/settings e toque em Conectar Telegram. '
      || 'Para não receber mais, envie /parar.';
  end if;

  return json_build_object('method', 'sendMessage', 'chat_id', v_chat, 'text', v_reply);
end;
$$;
