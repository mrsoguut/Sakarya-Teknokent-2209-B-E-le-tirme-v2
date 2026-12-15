import assert from 'node:assert/strict';
import {deliver} from '../server/mail.mjs';
const event={id:'demo-3',to:'test@example.org',subject:'Revizyon',body:'Test'};
const fake={sendMail:async m=>({accepted:[m.to],messageId:m.messageId})};
assert.equal(await deliver(event,fake,'demo@example.org'),'<demo-3@2209b.local>');
await assert.rejects(deliver({...event,to:''},fake,'demo@example.org'));
console.log('2 bildirim kontrolü başarılı. Ağ bağlantısı kurulmadı.');
