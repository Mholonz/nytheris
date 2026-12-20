import {createClient} from '@supabase/supabase-js';
import {Save,validSave} from './save';
const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
export const cloud=url&&key?createClient(url,key):null;
export async function cloudGet():Promise<{save:Save;revision:string}|null>{
 if(!cloud)throw Error('Cloud non configurato.');
 const {data:{user},error:authError}=await cloud.auth.getUser();if(authError||!user)throw Error('Accedi prima di sincronizzare.');
 const {data,error}=await cloud.from('nytheris_saves').select('save,revision').eq('user_id',user.id).maybeSingle();
 if(error)throw error;if(!data)return null;if(!validSave(data.save))throw Error('Salvataggio cloud incompatibile.');
 return {save:data.save,revision:data.revision};
}
export async function cloudPut(save:Save,revision:string|null):Promise<string>{
 if(!cloud)throw Error('Cloud non configurato.');
 const {data:{user},error:authError}=await cloud.auth.getUser();if(authError||!user)throw Error('Accedi prima di sincronizzare.');
 const next=crypto.randomUUID();
 const query=revision===null?cloud.from('nytheris_saves').insert({user_id:user.id,save,revision:next}):cloud.from('nytheris_saves').update({save,revision:next}).eq('user_id',user.id).eq('revision',revision);
 const {data,error}=await query.select('revision').maybeSingle();
 if(error||!data)throw Error('Salvataggio cloud modificato da un altro dispositivo o non disponibile. Ricaricalo prima di sincronizzare.');
 return data.revision;
}
