let pending=0, timer:ReturnType<typeof setTimeout>|undefined, delay:ReturnType<typeof setTimeout>|undefined;
let node:HTMLDivElement|null=null;
let result:{kind:string,title:string,detail:string}|null=null;
function hide(){node?.remove();node=null}
function show(kind:string,title:string,detail:string){
 hide();node=document.createElement('div');node.className='center-notification '+kind;node.setAttribute('role',kind==='error'?'alert':'status');
 const icon=document.createElement('span');icon.className='notification-icon';icon.setAttribute('aria-hidden','true');icon.textContent=kind==='loading'?'':kind==='error'?'!':'✓';
 const heading=document.createElement('strong');heading.textContent=title;const text=document.createElement('p');text.textContent=detail;node.append(icon,heading,text);document.body.append(node);
 if(kind!=='loading'){const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Dismiss notification');close.onclick=hide;node.append(close);}
}
export async function trackRequest<T>(url:string,method:string,work:()=>Promise<T>):Promise<T>{
 const silent=url==='/logout'||url==='/login';if(silent)return work();
 if(pending++===0){clearTimeout(timer);result=null;delay=setTimeout(()=>{if(pending)show('loading','Loading data','Please wait…')},180)}
 try{const value=await work();if(method.toUpperCase()!=='GET'&&result?.kind!=='error')result={kind:'success',title:method.toUpperCase()==='DELETE'?'Deleted successfully':'Saved successfully',detail:'Your changes have been saved.'};return value}
 catch(e){result={kind:'error',title:'Operation failed',detail:e instanceof Error?e.message:'Please try again.'};throw e}
 finally{if(--pending===0){clearTimeout(delay);hide();if(result){show(result.kind,result.title,result.detail);timer=setTimeout(hide,result.kind==='error'?6500:1800)}}}
}
