// HTTP on private VPN addresses is not a secure browser context.
export async function copyText(value:string){
 if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return;}
 const field=document.createElement('textarea');field.value=value;field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.focus();field.select();try{if(!document.execCommand('copy'))throw Error('Copie o texto manualmente.');}finally{field.remove();}
}
