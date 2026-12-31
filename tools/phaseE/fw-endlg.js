/* 展品視窗和點歌清單的固定標籤英文。作品名、故事、心得是資料，保留原文（2026-12-31） */
{const K={'珞珞':'LuoLuo','諾琳':'Noreen','珞珞與諾琳':'LuoLuo & Noreen'},
  F={'一般':'Regular','特典':'Promo','閃卡':'Holo','全圖閃':'Full-art holo','普卡':'Non-holo','無閃':'Non-holo','反閃':'Reverse holo'},
  T={'動畫':'Anime','綜藝':'Variety show','電影':'Film','影集':'Series','紀錄片':'Documentary','扭蛋':'Capsule toy','盒玩':'Blind box','模型':'Figure','公仔':'Figure'},w=x=>K[x]||T[x]||F[x]||x;
FWK.en({'珞珞與諾琳':'LuoLuo & Noreen','關閉':'Close','類型':'Type','系列':'Series','‹ 上一件':'‹ Previous','下一件 ›':'Next ›','上一件':'Previous','下一件':'Next','上一張':'Previous card','下一張':'Next card',
  '尺寸':'Size','比例':'Scale','品牌':'Brand','日期':'Date','正面':'Front','長度':'Length',
  '語言':'Language','稀有度':'Rarity','持有張數':'Copies owned','收藏者':'Collector','卡號':'Card no.','圖片':'Image','背面是同款卡共用的卡背圖':'The back is a stock image shared by cards of this type','特典來源':'Promo source','日文':'Japanese','英文':'English','中文':'Chinese',
  '＋ 放上展桌':'＋ Put on display table','翻面':'Flip','🔗 分享':'🔗 Share','📱 傾斜手機看反光':'📱 Tilt your phone to see the shine','寶可夢卡牌日、道館賽特典':'Pokémon Card Day / Gym event promo',
  '現役':'In use','分類':'Category','型號':'Model','使用人':'Used by','規格':'Specs','屬於':'Part of','螢幕':'Monitor','直立小螢幕':'Small vertical monitor','記憶體':'Memory','儲存裝置':'Storage','麥克風支架':'Mic arm','攝影機':'Camera','相機':'Camera','視訊鏡頭':'Webcam','手機鏡頭':'Phone camera','主機':'PC','主機板':'Motherboard','系統碟':'System drive','資料碟':'Data drive','機殼':'Case','螢幕掛燈':'Monitor light bar','燈光':'Lighting','混音器':'Mixer','擷取盒':'Capture box','XLR 麥克風線':'XLR cable','錄音介面':'Audio interface','音響':'Speakers','耳機':'Headphones',
  '作者':'Author','出版社':'Publisher','誰讀的':'Read by','✅ 讀完':'✅ Finished','📖 在讀':'📖 Reading','🔖 想讀':'🔖 Want to read',
  '上映':'Released','季數／集數':'Seasons / Episodes','在哪看':'Where to watch','誰看的':'Watched by','一起看':'Watched together','看完':'Finished','⚠️ 心得有雷，點我展開':'⚠️ Spoilers inside, tap to open','💿 館裡的原聲帶':'💿 Soundtrack in the museum',
  '前往作者頁面 ↗':"Artist's page ↗",'💌 二創':'💌 Fan art','🖌 委託':'🖌 Commission','🎁 贈圖':'🎁 Gift art','主角':'Featuring','伍輪的感想':'Our thoughts','作者的話':'From the artist',
  '🔄 多角度':'🔄 All angles','扭蛋':'Capsule toy','盒玩':'Blind box','往左轉':'Turn left','往右轉':'Turn right','展示方式':'Display mode',
  '飲料・本日推薦':"Drink · Today's pick",'美食・本日推薦':"Food · Today's pick",'餐廳・本日推薦':"Restaurant · Today's pick",'評分':'Rating','價位':'Price','店在':'Found in','怎麼點':'How to order','存成點餐小票':'Save as order slip','推薦':'Picked by',
  '已典藏':'Archived','伍輪博物館・時光標本室':'Fifth Wheel Museum · Timeline Archive','採集日期':'Collected on','所屬':'Belongs to','放回地層':'Return to strata','看修繕日誌這一筆':'See this entry in the restoration log','📺 頻道':'📺 Channel','🌐 網站':'🌐 Website','💞 生活紀念':'💞 Life moments',
  '看單品 ↗':'View item ↗','細節重點':'Details','珞珞的試穿筆記':"LuoLuo's fitting notes",'兩套造型對照':'Two looks compared','美感練習':'Style exercise','跟別套比較':'Compare with another look','配色':'Colors','← 我選這個':'← My pick','今日穿搭':"Today's look",'肩胸':'Shoulders & bust','腰臀':'Waist & hips','鞋襪':'Shoes & socks',
  '複製點歌指令':'Copy request command','✅ 已複製，貼到聊天室':'✅ Copied. Paste it in chat','整理清單':'Edit list','收起清單':'Hide list','清空':'Clear','已清空':'Cleared','復原':'Undo','清單最多 20 首，先移除一首才能再加':'The list holds 20 songs. Remove one to add another','今日想聽清單':'Songs I want today'},
 [[/^(\d+) 張$/,'$1'],[/^第 ?([\d一二三四五六七八九十]+) ?季$/,(m,a)=>`Season ${'一二三四五六七八九十'.indexOf(a)+1||a}`],[/^(\d{4}) 年$/,'$1'],
  [/^(一般|特典)・(閃卡|全圖閃|普卡|無閃|反閃)$/,(m,a,b)=>`${F[a]} · ${F[b]}`],
  [/^放上展桌：(.+)$/s,'Put on display table: $1'],[/^推薦人：(.+)$/,(m,a)=>`Picked by ${w(a)}`],[/^評分 ([\d.]+)／5$/,'Rating $1/5'],[/^價位 (\d)／3$/,'Price $1/3'],[/^([\d.]+) 顆星$/,'$1 stars'],
  [/^(.+) 的 (\d+) 個角度$/,'$1, $2 angles'],[/^本作品著作權屬於 (.+?)，經作者同意展出。僅供欣賞，請勿下載、轉載或商業使用。$/,(m,a)=>`Copyright belongs to ${w(a)}. Shown with the artist's permission. For viewing only: please don't download, repost or use commercially.`],
  [/^🎤 今日想聽 (\d+) \/ (\d+) 首$/,'🎤 Songs I want today: $1 / $2'],[/^🎤 總共唱過 (\d+) 次$/,'🎤 Sung $1 times in total'],[/^清單最多 (\d+) 首，有 (\d+) 首放不回來$/,'The list holds $1 songs; $2 could not be restored'],[/^移除 (.+)$/,'Remove $1']]);
}
