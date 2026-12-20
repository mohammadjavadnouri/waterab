"""Verify every exported document has meaningful static content, and internal assets resolve."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote,urlsplit
import os,sys,xml.etree.ElementTree as ET
root=Path("out");prefix=os.environ.get("NEXT_PUBLIC_BASE_PATH","");preview=os.environ.get("NEXT_PUBLIC_PREVIEW_MODE")=="1"
class Page(HTMLParser):
 def __init__(self):super().__init__();self.urls=[];self.main=False;self.h1=0;self.robots="";self.canonical="";self.lang=""
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=="main":self.main=True
  if tag=="h1":self.h1+=1
  if tag=="html":self.lang=a.get("lang","")
  if tag=="meta" and a.get("name")=="robots":self.robots=a.get("content","")
  if tag=="link" and a.get("rel")=="canonical":self.canonical=a.get("href","")
  if tag in ("a","img","script") or (tag=="link" and a.get("rel")=="stylesheet"):
   url=a.get("src") or a.get("href")
   if url:self.urls.append(url)
errors=[];count=0
for path in root.rglob("index.html"):
 if path.parent.name in ("404","_not-found"):continue
 p=Page();p.feed(path.read_text());count+=1
 if not p.main or p.h1!=1 or p.lang!="fa":errors.append(f"{path}: invalid static document")
 if not p.canonical.startswith("https://waterab.ir/"):errors.append(f"{path}: canonical missing")
 if preview and "noindex" not in p.robots:errors.append(f"{path}: preview indexable")
 for url in p.urls:
  if not url.startswith(prefix+"/") or url.startswith("//"):continue
  local=root/unquote(urlsplit(url).path[len(prefix)+1:])
  if not(local.is_file() or (local/"index.html").is_file()):errors.append(f"{path}: broken {url}")
sitemap=ET.parse(root/"sitemap.xml");urls=sitemap.findall(".//{*}loc")
if preview and urls:errors.append("Preview sitemap is not empty")
if not preview and len(urls)<80:errors.append("Production sitemap incomplete")
print(f"Verified {count} HTML documents; {len(urls)} sitemap URLs; {len(errors)} issues")
for e in errors[:40]:print(e)
sys.exit(bool(errors))
