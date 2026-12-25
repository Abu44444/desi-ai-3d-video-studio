const encoder=new TextEncoder()
const decoder=new TextDecoder()
const crcTable=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[n]=c>>>0}return t})()
function crc32(bytes:Uint8Array){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function u16(v:number){return new Uint8Array([v&255,(v>>>8)&255])}
function u32(v:number){return new Uint8Array([v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255])}
function join(chunks:Uint8Array[]){const size=chunks.reduce((n,c)=>n+c.length,0),out=new Uint8Array(size);let p=0;for(const c of chunks){out.set(c,p);p+=c.length}return out}
function safePath(path:string){if(!path || path.startsWith('/') || path.includes('\\') || path.split('/').some(p=>p==='..'||p==='')) throw new Error('ZIP में असुरक्षित फ़ाइल पाथ मिला।');return path}
export async function createZip(files:Array<{path:string;data:Blob|Uint8Array|string}>):Promise<Blob>{
 const local:Uint8Array[]=[],central:Uint8Array[]=[];let offset=0
 for(const file of files){const name=encoder.encode(safePath(file.path));const data=typeof file.data==='string'?encoder.encode(file.data):file.data instanceof Blob?new Uint8Array(await file.data.arrayBuffer()):file.data;const crc=crc32(data)
 const header=join([u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name])
 local.push(header,data)
 const cd=join([u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]);central.push(cd);offset+=header.length+data.length
 }
 const centralBytes=join(central),localBytes=join(local),end=join([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(centralBytes.length),u32(localBytes.length),u16(0)])
 return new Blob([localBytes,centralBytes,end],{type:'application/zip'})
}
export async function readZip(blob:Blob,maxBytes=100*1024*1024):Promise<Map<string,Uint8Array>>{
 if(blob.size>maxBytes)throw new Error('ZIP पैकेज 100 MB की सुरक्षित सीमा से बड़ा है।')
 const buffer=typeof blob.arrayBuffer==='function'?await blob.arrayBuffer():await new Promise<ArrayBuffer>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result as ArrayBuffer);reader.onerror=()=>reject(reader.error);reader.readAsArrayBuffer(blob)});const bytes=new Uint8Array(buffer),view=new DataView(bytes.buffer);let eocd=-1
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){eocd=i;break}
 if(eocd<0)throw new Error('मान्य ZIP directory नहीं मिली।')
 const count=view.getUint16(eocd+10,true),cdSize=view.getUint32(eocd+12,true),cdOffset=view.getUint32(eocd+16,true);if(cdOffset+cdSize>eocd)throw new Error('ZIP directory सीमा से बाहर है।');if(count>2000)throw new Error('ZIP में बहुत अधिक फ़ाइलें हैं।')
 const result=new Map<string,Uint8Array>();let p=cdOffset
 for(let i=0;i<count;i++){if(view.getUint32(p,true)!==0x02014b50)throw new Error('ZIP directory corrupt है।')
 if(p+46>bytes.length)throw new Error('ZIP directory अधूरी है।');const flags=view.getUint16(p+8,true),method=view.getUint16(p+10,true),expectedCrc=view.getUint32(p+16,true),size=view.getUint32(p+24,true),nameLen=view.getUint16(p+28,true),extraLen=view.getUint16(p+30,true),commentLen=view.getUint16(p+32,true),localOffset=view.getUint32(p+42,true),name=decoder.decode(bytes.slice(p+46,p+46+nameLen));safePath(name)
 if(flags!==0)throw new Error('ZIP encryption या unsupported flags समर्थित नहीं हैं।');if(method!==0)throw new Error('इस MVP में केवल uncompressed ZIP पैकेज समर्थित हैं।')
 if(size>maxBytes)throw new Error('ZIP entry सुरक्षित सीमा से बड़ी है।')
 const lp=localOffset;if(lp+30>bytes.length||view.getUint32(lp,true)!==0x04034b50)throw new Error('ZIP local header अमान्य है।');const localFlags=view.getUint16(lp+6,true),localMethod=view.getUint16(lp+8,true),localName=view.getUint16(lp+26,true),localExtra=view.getUint16(lp+28,true),localNameText=decoder.decode(bytes.slice(lp+30,lp+30+localName));if(localFlags!==flags||localMethod!==method||localNameText!==name)throw new Error('ZIP local header और directory मेल नहीं खाते।');const start=lp+30+localName+localExtra,data=bytes.slice(start,start+size)
 if(data.length!==size)throw new Error('ZIP entry अधूरी है।');if(crc32(data)!==expectedCrc)throw new Error('ZIP entry checksum मेल नहीं खाता।')
 if(result.has(name))throw new Error('ZIP में duplicate filename मिला।')
 result.set(name,data);p+=46+nameLen+extraLen+commentLen;if(p>cdOffset+cdSize)throw new Error('ZIP directory entry सीमा से बाहर है।')
 }
 return result
}
