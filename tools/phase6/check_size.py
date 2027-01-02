"""網站容量檢查（2027-01-02）：PR 合併前先看程式、樣式、後台、博物館和整站有沒有突然變大。
數字是 gzip 後的 KB（訪客真的要下載的量），整站是 MB（GitHub Pages 上限約 1 GB）。
真的需要變大時，把下面的上限調高，並在 PR 說明原因。
用法：python3 tools/phase6/check_size.py"""
import glob,gzip,os,sys
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');os.chdir(ROOT)
LIMIT=[('首頁 index.html',['index.html'],190),('前台程式 app/*.js',glob.glob('app/*.js'),480),('樣式 app/site.css',['app/site.css'],165),
  ('後台 admin/index.html',['admin/index.html'],360),('博物館 museum/index.html',['museum/index.html'],380)]
WARN,MAX=750,900
def total():
    z=0
    for d,ds,fs in os.walk('.'):
        ds[:]=[x for x in ds if x not in('.git','node_modules')]
        z+=sum(os.path.getsize(os.path.join(d,f)) for f in fs)
    return z/1e6
def check(sizes,site):
    """sizes：[(名稱, KB, 上限)]；回傳 (錯誤, 提醒)"""
    bad=[f'{n} {k:.0f} KB，超過上限 {m} KB' for n,k,m in sizes if k>m];warn=[f'{n} {k:.0f} KB，快到上限 {m} KB' for n,k,m in sizes if m*.95<k<=m]
    if site>MAX:bad.append(f'整個網站 {site:.0f} MB，超過 {MAX} MB')
    elif site>WARN:warn.append(f'整個網站 {site:.0f} MB，快到 {MAX} MB')
    return bad,warn
if __name__=='__main__':
    assert check([('a',101,100)],0)[0] and check([],MAX+1)[0] and check([],WARN+1)[1] and check([('a',50,100)],10)==([],[])
    sizes=[(n,sum(len(gzip.compress(open(f,'rb').read(),9,mtime=0)) for f in fs)/1024,m) for n,fs,m in LIMIT];site=total()
    for n,k,m in sizes:print(f'{n}：{k:.0f}／{m} KB')
    print(f'整個網站：{site:.0f}／{MAX} MB');bad,warn=check(sizes,site)
    for w in warn:print('::warning::'+w)
    for b in bad:print('::error::'+b)
    sys.exit(1 if bad else 0)
