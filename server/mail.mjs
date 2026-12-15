import {fileURLToPath} from "node:url";
import messages from "../js/templates.js";
// Yalnızca sunucu içinden çağrılır. Güvenilir, doğrulanmış olay kayıtları gerekir.
// Tarayıcıdaki örnek alıcıları ve demo bildirimlerini buraya aktarmayın.
export async function deliver(event,transport,from) {
  const {to,subject,body,id}=event;
  if(!id || !/^[\w-]+$/.test(id) || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to) ||
     !from || !subject || /[\r\n]/.test(subject) || !body) throw Error('Bildirim alanlarını kontrol edin.');
  const result=await transport.sendMail({from,to,subject,text:body,html:messages.letter(event,'cid:st-logo',process.env.PLATFORM_URL),attachments:[{filename:'logo.png',path:fileURLToPath(new URL('../assets/brand6.png',import.meta.url)),cid:'st-logo'}],messageId:'<'+id+'@2209b.local>'});
  if(!result.accepted?.length)throw Error('SMTP bildirimi kabul etmedi.');
  return result.messageId;
}
// Bu işlevi canlı sunucunun görev zamanlayıcısından çağırın.
// claim, sent ve failed kalıcı veri tabanında uygulanır. claim tek bir işçiye kilit verir.
export async function processMail(queue,env=process.env) {
  for(const key of ['SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASS','SMTP_FROM'])
    if(!env[key])throw Error(key+' eksik');
  const smtp=(await import('nodemailer')).default;
  const port=Number(env.SMTP_PORT);
  const transport=smtp.createTransport({host:env.SMTP_HOST,port,secure:port===465,requireTLS:true,
    auth:{user:env.SMTP_USER,pass:env.SMTP_PASS}});
  const event=await queue.claim();
  if(!event)return;
  let receipt;
  try{ receipt=await deliver(event,transport,env.SMTP_FROM); }
  catch(e){await queue.failed(event.id,e.message);return;}
  await queue.sent(event.id,receipt);
}
