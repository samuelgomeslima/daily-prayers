-- The app is now called Santificai-vos. Only the name changes in the reminder by e-mail.
create or replace function private.request_email(p_key text, p_address text, p_id uuid)
returns bigint
language sql
set search_path = ''
as $$
  select net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || p_key,
      -- A repeated attempt does not become a second message.
      'Idempotency-Key', 'confession-' || p_id
    ),
    body := jsonb_build_object(
      'from', 'Santificai-vos <lembretes@santificaivos.com.br>',
      'to', jsonb_build_array(p_address),
      -- Says nothing about confession, because it shows in notifications.
      'subject', 'Seu lembrete mensal',
      'headers', jsonb_build_object('List-Unsubscribe', '<' || link || '>'),
      'text', E'Olá!\n\n'
        || E'Este é o lembrete mensal que você pediu no Santificai-vos: chegou a hora de se preparar para a confissão.\n\n'
        || E'Fazer o exame de consciência:\nhttps://www.santificaivos.com.br/confession\n\n'
        || E'Se você já se confessou, registre a data no app para o próximo lembrete vir no dia certo.\n\n'
        || E'Para não receber mais estes e-mails:\n' || link || E'\n'
    ),
    timeout_milliseconds := 10000
  )
  from (select 'https://www.santificaivos.com.br/unsubscribe?id=' || p_id as link) links;
$$;
