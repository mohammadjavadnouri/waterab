"""Transform a public WordPress/WooCommerce API snapshot into static site data."""
import json,html as h,urllib.parse as u,re,pathlib,subprocess,concurrent.futures,sys
from lxml import html
ROOT=pathlib.Path(__file__).resolve().parents[1]
src=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../source-data')
assets=ROOT/'public/images/original'
assets.mkdir(parents=True,exist_ok=True)
def txt(markup):
 if not markup:return ''
 try:return re.sub(r'\s+',' ',html.fromstring(markup).text_content()).strip()
 except ValueError:return ''
def slug(s):return u.unquote(s)
def urlenc(url):return u.quote(url,safe=':/?&=%+#')
cats={'لوله':'pipe','سیفون':'trap','اتصال':'tee','زانو':'elbow','تبدیل':'reducer','واشر':'gasket','سه-راهی':'tee','کوپلر':'coupler','چهارراه':'cross','دریچه-بازدید':'access'}
jobs={}
def image(url,id):
 if not url:return ''
 name=str(id)+'.webp'
 jobs[name]=url
 return '/images/original/'+name
def download(job):
 name,url=job; dest=assets/name
 if dest.exists():return True
 temp=dest.with_suffix('.tmp')
 try:
  subprocess.run(['curl','-fsSL','--retry','1','--max-time','35',urlenc(url),'-o',str(temp)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  subprocess.run(['magick',str(temp),'-auto-orient','-strip','-resize','1200x1200>','-quality','81',str(dest)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  return True
 except Exception:
  print('missing',url,flush=True);return False
 finally:temp.unlink(missing_ok=True)
def read(fn):return json.load(open(src/fn))
products=[]
for p in read('products.json'):
 c=slug(p['categories'][0]['slug']) if p['categories'] else 'اتصال'
 name=h.unescape(p['name']).replace(' – corrugate','').strip()
 sizes=list(dict.fromkeys(int(n) for n in re.findall(r'(?<!\d)(?:110|125|160|200|250|315|400|500|600|800|1000)(?!\d)',name)))
 angle=45 if '45' in name else 90 if '90' in name else None
 render=cats.get(c,'tee')
 if render in ['elbow','tee','cross'] and angle:render+='-'+str(angle)
 if render=='pipe' and 'رایزری' in name:render='riser'
 products.append({'id':p['id'],'name':name,'slug':slug(p['slug']),'category':c,'price':int(p['prices']['price']) if p['prices']['price'] and int(p['prices']['price'])>0 else None,'sizes':sizes,'angle':angle,'description':txt(p['description']) or txt(p['short_description']),'specs':[{'label':a['name'],'value':'، '.join(t['name'] for t in a['terms'])} for a in p['attributes']], 'photos':[image(i['src'],i['id']) for i in p['images']],'render':render,'source':p['permalink'],'inStock':p.get('is_in_stock',False)})
posts=[]
for p in read('posts.json'):
 body=txt(p['content']['rendered'])
 body=body.replace('پاراگراف را تایپ میکنم تا تست کنم که چگونه نوشته ها را در اینجا منعکس کنم.','').replace('چیزی بنویسید که ارزش خواندن داشته باشد.','').strip()
 posts.append({'slug':slug(p['slug']),'title':h.unescape(p['title']['rendered']),'body':body,'modified':p['modified'][:10]})
about=next(p for p in read('pages.json') if p['id']==456)
aboutphotos=[image(i,'facility-'+str(n+1)) for n,i in enumerate(html.fromstring(about['content']['rendered']).xpath('//img/@src'))]
logo=html.parse(str(src/'home.html')).xpath('//img[contains(@alt,"لوگو")]/@src')[0]
image(logo,'logo')
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 results=dict(zip(jobs,pool.map(download,jobs.items())))
for p in products:p['photos']=[path for path in p['photos'] if results.get(path.split('/')[-1])]
aboutphotos=[path for path in aboutphotos if results.get(path.split('/')[-1])]
data={'products':products,'posts':posts,'about':{'text':txt(about['content']['rendered']),'photos':aboutphotos},'logo':'/images/original/logo.webp' if results.get('logo.webp') else None,'imported':'2026-12-20'}
(ROOT/'lib/data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
print('Imported',len(products),'products and',len(posts),'posts;',sum(results.values()),'of',len(results),'images')
