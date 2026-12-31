import {createRemoteJWKSet,jwtVerify} from 'jose';
import {db,secret} from './db';
export type Member={id:string;role:'admin'|'editor'|'author';name:string};
let jwks:ReturnType<typeof createRemoteJWKSet>|undefined, cachedUrl='';
export async function member(request:Request):Promise<Member|null>{
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 const base=secret('NEON_AUTH_BASE_URL'),url=secret('NEON_AUTH_JWKS_URL');
 if(!token||!base||!url)return null;
 try{
  if(!jwks||cachedUrl!==url){jwks=createRemoteJWKSet(new URL(url));cachedUrl=url;}
  const {payload}=await jwtVerify(token,jwks,{issuer:new URL(base).origin,algorithms:['EdDSA']});
  if(!payload.sub||typeof payload.exp!=='number')return null;
  const [r]=await db()`select role,display_name from cms_member where auth_user_id=${payload.sub} and active=true`;
  return r?{id:payload.sub,role:r.role,name:r.display_name||'Redaksi'}:null;
 }catch{return null;}
}
