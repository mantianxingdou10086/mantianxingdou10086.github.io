export const imageTypes=Object.freeze({png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif'});
export const imageLimit=8*1024*1024;
const imageName='[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\\.(?:png|jpg|webp|gif)';
export const imagePath=new RegExp(`^media/${imageName}$`);
const imageLine=new RegExp(`^!\\[([^\\]\\r\\n]*)\\]\\(\\./(media/${imageName})\\)$`);

export function parseImageLine(line){
  const match=imageLine.exec(line.trim());
  return match?{alt:match[1],path:match[2]}:null;
}

export const isCodeFence=line=>line.startsWith('```');
export function articleImagePaths(body=''){
  const paths=new Set();let code=false;
  for(const line of body.split('\n')){
    if(isCodeFence(line)){code=!code;continue;}
    if(!code){const image=parseImageLine(line);if(image)paths.add(image.path);}
  }
  return paths;
}