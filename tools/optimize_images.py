"""雙層圖片壓縮管線（Phase 1.2）
掃描 covers/、vinyl/、pets/、cards/、outfits/、gear/、books/、films/、fanart/、timeline/、toys/、want/、crew/、eats/、store/、posters/ 的原始圖，產生：
  {檔名}_thumb_400w.webp  列表縮圖（寬 400，原圖較小就不放大）
  {檔名}_full_1200w.webp  詳情大圖（寬 1200，原圖較小就不放大）
已經是最新的就跳過（比對修改時間），可重複執行。
用法：python3 tools/optimize_images.py [資料夾 ...]"""
import sys,os
from PIL import Image,ImageOps

DIRS=sys.argv[1:] or ['covers','vinyl','pets','cards','outfits','gear','books','films','fanart','timeline','toys','want','crew','eats','store','posters']
SRC_EXT={'.jpg','.jpeg','.png','.webp'}
SIZES=(('thumb_400w',400,80),('full_1200w',1200,82))

def is_derivative(name):
    return any(name.endswith(f'_{tag}.webp') for tag,_,_ in SIZES)

def build(src):
    stem=os.path.splitext(src)[0];made=0
    with Image.open(src) as im:
        im=ImageOps.exif_transpose(im)
        if im.mode not in ('RGB','RGBA'):im=im.convert('RGBA' if 'transparency' in im.info else 'RGB')
        for tag,w,q in SIZES:
            out=f'{stem}_{tag}.webp'
            if os.path.exists(out) and os.path.getmtime(out)>=os.path.getmtime(src):continue
            r=im if im.width<=w else im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
            r.save(out,'WEBP',quality=q,method=6);made+=1
    return made

def main():
    total=0;errors=0
    for d in DIRS:
        if not os.path.isdir(d):continue
        for name in sorted(os.listdir(d)):
            path=os.path.join(d,name)
            if os.path.splitext(name)[1].lower() not in SRC_EXT or is_derivative(name):continue
            try:total+=build(path)
            except Exception as e:errors+=1;print(f'::warning file={path}::無法轉檔：{e}')
    print(f'產生 {total} 個 WebP，失敗 {errors} 個')
    return 1 if errors and not total else 0

if __name__=='__main__':sys.exit(main())
