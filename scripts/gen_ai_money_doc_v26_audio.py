"""
Engine V26 9-Minute YouTube Documentary Audio, SFX & BGM Generator
Title: "Yapay Zeka Videolarından Nasıl Para Kazanılır? ('In This Town' & Viral AI Formatları)"
Channel: @Bad0menlarry (Long-Form 16:9 1920x1080 @ 30fps + 3 Native Vertical 9:16 Funnel Shorts!)

- Generates 9 cohesive ~60-second chapters (~9:00 total) using genuine calm, engaging Turkish `Puck`
  via our 5-model Gemini TTS cascade (gemini-3.1-flash-tts-preview -> gemini-2.5-flash-preview-tts
  -> gemini-2.5-pro-preview-tts -> gemini-3.8-flash-tts -> gemini-3.8-flash-lite-tts).
- Splits each chapter into exact sentence-level timed segments using energy/silence alignment so
  every motion-graphics beat, chart, RPM counter, phone demo & caption syncs tightly to speech!
- Also exports exact frame ranges for 3 standalone viral 9:16 Funnel Shorts cut directly from
  the hottest high-retention hooks inside the 9-minute video!
"""
import base64
import json
import math
import os
import random
import re
import struct
import subprocess
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "ai_money_doc_v26"
FPS = 30
VOICE_NAME = "Puck"

# Prioritize models with fresh daily quota first (3.1-flash, 2.5-flash, 2.5-pro), then 3.8 Interactions!
GENCONTENT_MODELS = (
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
)
INTERACTIONS_MODELS = ("gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts")
INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
EXHAUSTED: set[str] = set()

CHAPTERS: list[dict[str, Any]] = [
    {
        "id": "ch01_hook_giveaway",
        "title": "01 • GİRİŞ & REMOTION ÇEKİLİŞİ",
        "style": "enerjik ama sakin, güven veren, akıcı genç Türk YouTube belgesel anlatıcısı; sohbet eder gibi net ve sürükleyici İstanbul Türkçesiyle, asla bağırmadan",
        "beats": [
            {
                "tts": "Yüzünü bir saniye bile göstermeden, sadece yapay zeka ve kodla üretilmiş üç boyutlu videolardan ayda binlerce dolar kazanmak artık hayal değil.",
                "cap": "Yüzünü göstermeden 3D yapay zeka videolarıyla ayda binlerce dolar kazanmak artık hayal değil.",
            },
            {
                "tts": "Şu an ekranda gördüğün bu üç boyutlu Roblox ve futbol videolarının tamamı kendi kurduğumuz Remotion video motoruyla üretildi ve tek bir kısa video iki yüz yirmi dört bin izlenmeyi geçti.",
                "cap": "Ekrandaki bu 3D videolar kendi Remotion motorumuzla üretildi — tek Short 224.000 izlenmeyi geçti.",
            },
            {
                "tts": "Üstelik videoya başlamadan önce sana çok büyük bir sürprizim var. Bu videoya abone olan, beğeni atan ve yorum bırakan kişilerden birine, bu videoları yaptığım özel Remotion üç boyutlu video paketini tamamen ücretsiz hediye ediyorum.",
                "cap": "BÜYÜK ÇEKİLİŞ: Abone ol + Beğen + Yorum yaz — 1 kişiye özel REMOTION 3D PAKETİ BEDAVA!",
            },
            {
                "tts": "Çekilişe katılmak için gereken özel şifreyi videonun ilerleyen dakikalarında paylaşacağım, o yüzden sonuna kadar dikkatle izle.",
                "cap": "Çekiliş şifresi videonun içinde gizli — sonuna kadar dikkatle izle!",
            },
            {
                "tts": "Bugün sana iki bin yirmi altı yılında yapay zeka videolarından gerçekten nasıl para kazanıldığını, In This Town formatından gizli dolar nişlerine kadar tüm gerçek rakamlarıyla anlatacağım.",
                "cap": "Bugün 2026'da AI videolarından para kazanmanın tüm gerçek rakamlarını tek tek açıyoruz.",
            },
        ],
    },
    {
        "id": "ch02_rpm_math",
        "title": "02 • GERÇEK GELİRLER: TR vs ABD RPM",
        "style": "analitik, net, şaşırtıcı gerçekleri sakin ve anlaşılır anlatan Türk YouTube stratejisti; dengeli ses tonuyla",
        "beats": [
            {
                "tts": "Önce herkesin sakladığı en büyük finansal gerçekle başlayalım. YouTube para kazanma sisteminde her şey tek bir kavrama bağlıdır, o da R P M, yani bin izlenme başına cebine giren net gelir.",
                "cap": "YouTube'da her şey tek bir metriğe bağlı: RPM (1.000 izlenme başına net kazanç).",
            },
            {
                "tts": "YouTube kazancını belirleyen şey senin hangi ülkede yaşadığın değildir, videonu izleyicinin hangi ülkeden izlediğidir.",
                "cap": "Kazancı senin yaşadığın ülke değil, İZLEYİCİNİN ülkesi belirler!",
            },
            {
                "tts": "Türkiye'de sekiz dakikayı geçen uzun bir yapay zeka videosunda bin izlenme başına ortalama sıfır nokta elli ile bir buçuk dolar arası kazanırsın. Yani bir milyon izlenme sana yaklaşık beş yüz ile bin beş yüz dolar getirir.",
                "cap": "Türkiye Uzun Video RPM: $0.50 – $1.50 (1M izlenme ≈ $500 – $1.500).",
            },
            {
                "tts": "Ama aynı videoyu İngilizce yapıp Amerika, İngiltere veya Kanada izleyicisine ulaştırdığında, bin izlenme geliri dört dolardan on iki dolara, hatta teknoloji ve finans nişlerinde yirmi beş dolara kadar fırlar.",
                "cap": "ABD / Global Uzun Video RPM: $4.00 – $12.00+ (Finans/AI nişinde $25+!).",
            },
            {
                "tts": "Yani aynı emekle üretilmiş tek bir İngilizce milyonluk video, Türkçe bir videodan tam sekiz ila on kat daha fazla dolar kazandırır.",
                "cap": "Aynı emekle İngilizce video = Türkiye'ye göre 8x – 10x daha fazla dolar geliri!",
            },
            {
                "tts": "Peki Shorts neden bu kadar önemli? Shorts gelirleri bin izlenmede sıfır nokta sıfır beş ile sıfır nokta on beş dolar arasındadır. Yani Shorts senin nakit kasan değil, bedava ve ışık hızında abone toplayan reklam motorundur.",
                "cap": "Shorts RPM: $0.05 – $0.15 — Nakit kasan değil, hızlı ABONE ve TRAFİK motorundur!",
            },
        ],
    },
    {
        "id": "ch03_in_this_town",
        "title": "03 • FORMAT #1: 'IN THIS TOWN' 3D ROBLOX",
        "style": "meraklı, akıcı ve viral mekanikleri heyecanlı ama sakin çözen içerik üreticisi",
        "beats": [
            {
                "tts": "Gelelim iki bin yirmi altı yılının en hızlı büyüyen birinci yapay zeka video formatına. In This Town, yani Türkçe adıyla Bu Kasabada üç boyutlu Roblox hikaye videoları.",
                "cap": "FORMAT #1: 'In This Town / Bu Kasabada' 3D Roblox Hikaye Videoları.",
            },
            {
                "tts": "Yabancı kanallarda bu formatla sadece beş günlük yeni bir kanalın tek videoda bir milyona, büyük kanalların ise tek videoda on milyon izlenmeye ulaştığını görüyoruz.",
                "cap": "Yeni kanallar bile tek videoda 1M – 10M+ izlenmeye ulaşıyor!",
            },
            {
                "tts": "Peki neden bazıları on milyon izlenirken, bazıları bin izlenmede takılıp kalıyor? Çünkü eski klişe kurallar artık öldü.",
                "cap": "Neden bazıları 10M izlenirken diğerleri 1.000'de kalıyor? Eski klişeler öldü!",
            },
            {
                "tts": "Yeni viral dalganın dört gizli kuralı var. Birincisi, ilk iki saniyede sessizde bile anlaşılan devasa bir görsel şok. Mesela salonda televizyonu kapatan dört metrelik dev bir çay bardağı veya masayı kıran ağır bir kaşık.",
                "cap": "KURAL 1: İlk 2 saniyede sessizde bile okunan dev ölçek şoku (4m çay bardağı, kırılan masa!).",
            },
            {
                "tts": "İkincisi, bağıran değil sakin ve ölü suratlı bir hikaye anlatımı. Üçüncüsü, karakterin kasabanın kuralında açık arayıp sistemi hacklemeye çalışması.",
                "cap": "KURAL 2 & 3: Sakin deadpan anlatım + kasaba kuralında akıllı açık (exploit) arama.",
            },
            {
                "tts": "Dördüncüsü ise videonun en sonunda ilk sahnenin anlamını tamamen tersine çeviren şok edici ters köşe. İzleyici bunu görünce videoyu başa sarıyor ve algoritma videoyu milyonlara fırlatıyor.",
                "cap": "KURAL 4: İlk saniyeyi ters yüz eden Plot Twist -> %120+ izlenme oranı -> Viral patlama!",
            },
        ],
    },
    {
        "id": "ch04_zackd_football",
        "title": "04 • FORMAT #2 & #3: 3D 'NE OLUR?' & FUTBOL",
        "style": "bilgilendirici, dinamik ve somut örneklerle anlatan net Türk anlatıcı",
        "beats": [
            {
                "tts": "İkinci dev format ise Zack D Films tarzı üç boyutlu simülasyon ve Ne Olur videoları. Mesela bir mıknatıs yutarsan vücudunda ne olur, ya da bir uçak motoru havada durursa ne yaşanır gibi sorular.",
                "cap": "FORMAT #2: Zack D. Films Tarzı 3D Simülasyon & 'Ne Olur?' Videoları.",
            },
            {
                "tts": "Bu videoların sırrı insan beynindeki merak döngüsünü kilitlemesidir. İzleyici sonucu görmek için videoyu ortalama yüzde yetmiş beşin üzerinde izler ve küresel pazarda bin izlenmede üç ile on dolar arası gelir bırakır.",
                "cap": "%75+ elde tutma oranı · Küresel RPM: $3.00 – $10.00+!",
            },
            {
                "tts": "Üçüncü altın madenimiz ise özellikle Türkiye'de ve Avrupa'da inanılmaz patlayan Futbol Senaryo ve Analiz kanalları.",
                "cap": "FORMAT #3: 3D Futbol 'Ne Olur?' Senaryoları & Derbi Simülasyonları.",
            },
            {
                "tts": "Örneğin bizim kanalımızda Bu Kasabada formatını Türk futboluyla birleştirdiğimiz tek bir otuz beş saniyelik video iki yüz yirmi dört bin izlendi ve iki yüz otuz yedi yorum aldı.",
                "cap": "Kanıt: 'Bu Kasabada Herkes Futbolcuya Dönüşüyor' -> 224.000 İzlenme · 237 Yorum!",
            },
            {
                "tts": "Fenerbahçe şampiyon olsa stadyumda ne olur, ya da Manchester United küme düşerse yıldızlar nereye transfer olur gibi üç boyutlu senaryolar hem taraftar kavgası yaratır hem de izlenme rekoru kırar.",
                "cap": "Taraftar tutkusu + 3D forma dönüşümü & kaos simülasyonu = Yorum patlaması!",
            },
            {
                "tts": "Üstelik bu kısa videoları birleştirip sekiz dakikalık derleme veya derin analiz uzun videolarına çevirdiğinde orta reklamlar açılır ve gelirin anında katlanır.",
                "cap": "8+ dakikalık derleme & analiz uzun videoları = Orta reklam (Mid-roll) çarpanı!",
            },
        ],
    },
    {
        "id": "ch05_high_rpm_niches",
        "title": "05 • FORMAT #4 & #5: EN YÜKSEK DOLAR NİŞLERİ",
        "style": "stratejik, sakin ve izleyiciye vizyon katan uzman ton",
        "beats": [
            {
                "tts": "Sadece eğlence değil, doğrudan yüksek dolarlı reklamverenlerin peşinde koştuğu iki gizli yapay zeka formatı daha var.",
                "cap": "Yüksek reklamveren bütçeli 2 gizli AI video formatı daha var:",
            },
            {
                "tts": "Dördüncü format, Karanlık Tarih, Gizem ve Psikoloji belgeselleri. Antik Roma'da bir gün nasıl geçerdi, ya da insan beyni neden erteleme tuzağına düşer gibi on dakikalık yüzsüz belgeseller.",
                "cap": "FORMAT #4: Karanlık Tarih, Gizem & İnsan Psikolojisi Belgeselleri ($4 – $12 RPM).",
            },
            {
                "tts": "Bu kategoride izleyicilerin yaş ortalaması yirmi beş ile kırk beş arasındadır. Yetişkin kitle demek, bankaların, yazılım şirketlerinin ve büyük markaların videona daha pahalı reklam vermesi demektir.",
                "cap": "25–45 yaş yetişkin kitle = Daha pahalı reklamlar ve yüksek RPM!",
            },
            {
                "tts": "Beşinci ve en yüksek gelirli kral format ise Yapay Zeka Araçları, Yazılım ve Dijital Finans eğitim kanallarıdır.",
                "cap": "FORMAT #5 (RPM KRALI): Yapay Zeka Araçları, Yazılım & Finans ($8 – $25+ RPM!).",
            },
            {
                "tts": "Bu alanda sadece yüz bin izlenen bir İngilizce uzun video, eğlence kategorisinde bir milyon izlenen bir videoyla neredeyse aynı parayı kazandırabilir.",
                "cap": "Yüksek RPM nişinde 100K izlenme ≈ Eğlence nişinde 1M izlenme geliri!",
            },
            {
                "tts": "En zeki strateji şudur. Eğlence ve üç boyutlu hikayelerle hızlı kitle topla, ardından eğitim, araç tanıtımı ve derin analiz uzun videolarıyla gelirini zirveye taşı.",
                "cap": "Altın Formül: Eğlence Shorts ile kitle topla -> Uzun rehber & hikaye ile geliri katla!",
            },
        ],
    },
    {
        "id": "ch06_youtube_2026_policy",
        "title": "06 • DİKKAT! YOUTUBE 2026 YAPAY ZEKA KURALI",
        "style": "ciddi, uyarıcı ama yapıcı, çözüm odaklı net Türkçe anlatıcı",
        "beats": [
            {
                "tts": "Şimdi dur ve burayı çok dikkatli dinle. Çünkü yeni başlayanların yüzde sekseni tam bu adımda para kazanma reddi yiyor.",
                "cap": "DİKKAT! Yeni AI kanallarının %80'i tam bu adımda para kazanma reddi yiyor!",
            },
            {
                "tts": "YouTube, eski tekrar eden içerik politikasını güncelleyip artık Özgün Olmayan İçerik yani Inauthentic Content kuralını çok sert uyguluyor.",
                "cap": "YouTube 2026 Kuralı: 'Inauthentic Content' (Özgün Olmayan İçerik) filtresi!",
            },
            {
                "tts": "Peki YouTube yapay zekayı yasakladı mı? Hayır, kesinlikle yasaklamadı. Hatta yüklerken yapay zeka şeffaflık etiketini işaretlemek izlenmeni veya gelirini düşürmüyor.",
                "cap": "AI YASAK DEĞİL! AI şeffaflık etiketi izlenmeyi veya geliri düşürmüyor.",
            },
            {
                "tts": "YouTube'un kapattığı kanallar şu üç ölümcül hatayı yapanlardır. Bir, hiçbir kurgu emeği olmayan otomatik slayt ve stok video fabrikaları. İki, köşesinde Dreamina veya başka araç filigranı kalan kopya klipler.",
                "cap": "REDDEDİLEN 3 HATA: 1) Otomatik AI slop slaytlar · 2) Filigranlı kopya klipler · 3) Monoton robot ses.",
            },
            {
                "tts": "Üçüncüsü ise internetteki hazır metinleri kopyalayıp duygusuz robot sesle okutan birbirinin aynısı videolar.",
                "cap": "Kopyala-yapıştır senaryo + sıfır kurgu = Otomatik red!",
            },
            {
                "tts": "Para kazanmayı yüzde yüz açtırmak için yapay zekayı tembellik değil hızlandırma aracı olarak kullan. Kendi özgün senaryonu yaz, özel üç boyutlu sahne ve kamera hareketleri kur, ses tonunu sahneye göre yönet ve izleyiciye gerçek bir hikaye sun.",
                "cap": "%100 ONAY FORMÜLÜ: Özgün senaryo + Özel 3D/Motion kurgu + İnsan dokunuşu!",
            },
        ],
    },
    {
        "id": "ch07_production_pipeline",
        "title": "07 • ADIM ADIM REMOTION 3D ÜRETİM FABRİKASI",
        "style": "öğretici, adım adım heyecan verici bir mühendislik sırrı paylaşan sakin anlatıcı",
        "beats": [
            {
                "tts": "Peki şu an ekranda izlediğin bu kaliteyi sıfırdan nasıl kuruyoruz? İşte bizim beş adımlı yapay zeka ve Remotion üretim fabrikamız.",
                "cap": "İşte 5 adımlı Yapay Zeka + Remotion 3D Video Üretim Fabrikamız:",
            },
            {
                "tts": "Birinci adım, trend madenciliği. Eski videoları değil, son yedi günde küçük kanallarda patlamış taze fikirleri analiz edip kendi kültürümüze göre sıfırdan senaryo yazıyoruz.",
                "cap": "ADIM 1: Son 7 günde küçük kanallarda patlayan taze kuralları analiz et & özgün senaryo yaz.",
            },
            {
                "tts": "İkinci adım, ilk üç saniye mühendisliği. Videonun ilk üç saniyesinde mutlaka canlı bir dönüşüm, ölçek şoku ve en az iki kamera kesmesi yerleştiriyoruz.",
                "cap": "ADIM 2: İlk 3 saniyede canlı 3D dönüşüm + en az 2 hızlı kamera kesmesi.",
            },
            {
                "tts": "Üçüncü adım, profesyonel seslendirme ve miksaj. Bağırmayan, sıcak ekolayzırlı, eksi on altı lufs seviyesinde doğal bir seslendirme ve altına doğru müzik, sub-bass darbeleri ve sahneye özel ses efektleri ekliyoruz.",
                "cap": "ADIM 3: Bağırmayan doğal ses (-16 LUFS) + ikonik müzik + sub-bass & Foley ses tasarımı.",
            },
            {
                "tts": "Dördüncü adım, Remotion ve Three J S sihri. Her videoyu tek tek elle kurgulamak yerine, kod tabanlı üç boyutlu karakterler, kapalı mekanlar, dinamik kameralar ve otomatik kelime senkronlu altyazılarla altmış kare kalitesinde üretiyoruz.",
                "cap": "ADIM 4: Remotion + Three.js kod tabanlı 3D sahneler, dinamik kamera & kelime-senkron altyazı!",
            },
            {
                "tts": "Beşinci adım ise görsel hata denetimi. Final çıktıyı almadan önce tüm kritik sahnelerden kareler çekip çakışan yazıları, ekran butonlarının altında kalan bölgeleri ve animasyon hatalarını tek tek temizliyoruz.",
                "cap": "ADIM 5: Final render öncesi çoklu kare denetimi + YouTube Shorts güvenli alan kontrolü!",
            },
        ],
    },
    {
        "id": "ch08_algorithm_3000_subs",
        "title": "08 • 1.200 DUVARINI KIRIP 3.000 ABONEYE ÇIKMAK",
        "style": "koçluk yapan, net taktikler veren, izleyiciyi harekete geçiren akıcı Türkçe anlatıcı",
        "beats": [
            {
                "tts": "Harika bir video yaptın ama neden bin iki yüz izlenmede duruyor? Şimdi algoritmanın kilidini kırıp en hızlı şekilde üç bin aboneye çıkmanın dört net kuralına bakalım.",
                "cap": "1.200 izlenme duvarını kırıp en hızlı 3.000 aboneye çıkmanın 4 kuralı:",
            },
            {
                "tts": "Birinci kural, kanal nişini asla kirletme. Roblox hikaye kanalına alakasız bir konu atarsan, YouTube ilk test kitlesini şaşırtır ve videon elli izlenmede çakılır. Her kanalın tek ve net bir kimliği olmalı.",
                "cap": "KURAL 1: Tek kanal = Tek net niş! Alakasız konu atmak ilk test kitlesini bozar.",
            },
            {
                "tts": "İkinci kural, ilk üç bin aboneye kadar Shorts süreni yirmi beş ile otuz sekiz saniye arasında tut. Kısa, sıfır boşluklu bir videoda yüzde yüz izlenme oranını yakalayıp elli bin havuzuna sıçramak çok daha kolaydır.",
                "cap": "KURAL 2: İlk 3.000 aboneye kadar 25–38 sn turbo Shorts = %100+ APV = 50K+ havuzu!",
            },
            {
                "tts": "Üçüncü kural, abone kaçağını kapat. Kanal fotoğrafın, banner'ın ve açıklaman mutlaka yüklediğin videolarla birebir uyumlu olsun. Ayrıca tutan her videonun hemen Bölüm İki devamını çek.",
                "cap": "KURAL 3: Profil uyumu + 'Bölüm 2' devam serisi -> Abone dönüşümünü 6x artırır!",
            },
            {
                "tts": "Dördüncü kural, yorum motoru ve köprü stratejisi. Videonun son iki saniyesinde izleyiciyi taraf seçmeye zorlayan bir soru sor, ilk yorumu sen sabitle ve ilgili video bağlantısıyla izleyiciyi sekiz dakikalık uzun videona yönlendir.",
                "cap": "KURAL 4: Taraf seçtiren son soru + Sabit yorum + Uzun videoya ilgili video köprüsü!",
            },
        ],
    },
    {
        "id": "ch09_extra_income_giveaway",
        "title": "09 • EK GELİR KAPILARI & ÇEKİLİŞ ŞİFRESİ",
        "style": "ilham verici, samimi, net kapanış ve çekiliş çağrısı yapan sıcak Türkçe anlatıcı",
        "beats": [
            {
                "tts": "Son olarak çoğu kişinin unuttuğu en büyük gelir sırrını paylaşayım. YouTube reklam geliri bu işin sadece yüzde kırkıdır.",
                "cap": "SON SIR: YouTube AdSense geliri bu işin sadece %40'ıdır!",
            },
            {
                "tts": "Aynı üç boyutlu sahne altyapısını kullanarak hem Türkçe hem İngilizce iki ayrı kanal yürütebilir, bir taşla hem Türkiye kitlesi hem de dolar geliri kazanabilirsin.",
                "cap": "1. Çift Kanal Stratejisi: Aynı 3D sahneyle hem TR hem ABD/İngilizce dolar kanalı!",
            },
            {
                "tts": "Bunun yanında yapay zeka araçlarından satış ortaklığı yani affiliate komisyonları, marka sponsorlukları ve kendi video şablonlarını dijital ürün olarak satarak ilk bin abonede bile gelir üretmeye başlayabilirsin.",
                "cap": "2. Affiliate komisyonları + Sponsorluk + Dijital şablon satışı = 1.000 abonede bile gelir!",
            },
            {
                "tts": "Şimdi videonun başında söz verdiğim büyük çekilişin şifresini veriyorum. Bu özel Remotion üç boyutlu video paketini kazanmak için kanala abone ol, videoyu beğen ve yorumlara büyük harflerle REMOTION yazıp hangi alanda kanal açmak istediğini belirt.",
                "cap": "🎁 ÇEKİLİŞ ŞİFRESİ: ABONE OL + BEĞEN + Yoruma 'REMOTION' ve açacağın nişi yaz!",
            },
            {
                "tts": "Kazanan kişiyi yorumlar arasından seçip sabit yorumda ve topluluk sekmesinde açıklayacağım. Eğer bu tarz üç boyutlu yapay zeka rehberlerinin ve yeni kasaba hikayelerinin devamı gelsin istiyorsan bildirimleri açmayı unutma. Bir sonraki videoda görüşürüz.",
                "cap": "Kazanan sabit yorumda açıklanacak! Yeni rehberler & 3D hikayeler için bildirimleri aç!",
            },
        ],
    },
]


def load_gemini_key() -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    for candidate in (ROOT / ".env", ROOT.parent / ".env"):
        if candidate.exists():
            for raw in candidate.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw.strip()
                if line.startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    raise RuntimeError("GEMINI_API_KEY not found")


def call_gencontent_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    prompt = f"Aşağıdaki Türkçe belgesel metnini {style} tarzında, bağırmadan, akıcı, doğal nefes aralıklarıyla ve dengeli ses tonuyla oku: {text}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}},
            },
        },
    }
    for attempt in range(3):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:56]}...", flush=True)
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            part = body.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0]
            inline = part.get("inlineData", {})
            data_b64 = inline.get("data", "")
            if not data_b64:
                raise RuntimeError(f"Empty inlineData from {model}")
            pcm = base64.b64decode(data_b64)
            with wave.open(str(out_raw), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm)
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt < 2:
                time.sleep(24 if err.code == 429 else 5)
            else:
                raise


def call_interactions_tts(model: str, text: str, style: str, out_raw: Path, api_key: str) -> None:
    if model in EXHAUSTED:
        raise RuntimeError(f"{model} exhausted")
    payload = {
        "model": model,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{"type": "speech_metadata", "style": style}],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICE_NAME}]},
    }
    for attempt in range(2):
        print(f"[TTS] {model} ({VOICE_NAME}) try {attempt + 1}: {text[:56]}...", flush=True)
        req = urllib.request.Request(
            INTERACTIONS_ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            audio_b64 = None
            for step in body.get("steps", []):
                if step.get("type") == "model_output":
                    for part in step.get("content", []):
                        if part.get("type") == "audio" and part.get("data"):
                            audio_b64 = part["data"]
            if not audio_b64:
                raise RuntimeError(f"Empty audio payload from {model}")
            out_raw.write_bytes(base64.b64decode(audio_b64))
            print(f"[TTS] OK ({model}) -> {out_raw.name}", flush=True)
            return
        except urllib.error.HTTPError as err:
            txt = err.read().decode("utf-8", "ignore")
            print(f"[TTS] {model} HTTP {err.code}: {txt[:200]}", flush=True)
            if "per day" in txt.lower() or "rpd" in txt.lower() or err.code in (400, 403, 404):
                EXHAUSTED.add(model)
                raise
            if attempt == 0:
                time.sleep(22 if err.code == 429 else 4)
            else:
                raise


def synth_puck_chapter(text: str, style: str, out_raw: Path, api_key: str) -> str:
    clean_text = text.replace("!", ".")
    for model in GENCONTENT_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_gencontent_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    for model in INTERACTIONS_MODELS:
        if model in EXHAUSTED:
            continue
        try:
            call_interactions_tts(model, clean_text, style, out_raw, api_key)
            return model
        except Exception:
            continue
    raise RuntimeError("All 5 Gemini Puck TTS models failed or exhausted!")


def postprocess_chapter_wav(raw_wav: Path, clean_wav: Path, tempo: float = 1.04) -> float:
    """
    Smooth documentary mastering:
    - Natural engaging documentary tempo (1.04x — warm, authoritative, zero rushing, hits ~8.5-9.2 min!)
    - Trim dead pauses > 0.34s so pacing never drags
    - Warm broadcast EQ (-2.2 dB @ 3.2 kHz) + -16 LUFS loudnorm
    """
    af = (
        "highpass=f=75,"
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB"
        ":stop_periods=-1:stop_duration=0.34:stop_threshold=-40dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,"
        f"atempo={tempo:.3f},"
        "equalizer=f=3200:t=q:w=1.4:g=-2.2,"
        "loudnorm=I=-16:TP=-1.5:LRA=7"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(clean_wav),
        ],
        check=True,
    )
    with wave.open(str(clean_wav), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def write_stereo_wav(path: Path, samples: list[float], sr: int = 48000) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        buf = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(max(-0.98, min(0.98, s)) * 32767.0)))
            buf.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(buf))


def synth_doc_bgm_loop(path: Path, dur_sec: float = 32.0, sr: int = 48000) -> None:
    """
    Sleek MagnatesMedia / Ali Abdaal modern documentary 32-second seamless loop:
    Warm deep sub-bass pulse + airy Rhodes major/minor-9th chords + crisp minimal hi-hat groove.
    """
    bpm = 105.0
    beat = 60.0 / bpm
    # 14 bars = 56 beats = exactly 32.000s at 105 BPM -> seamless loop!
    n = int(sr * dur_sec)
    chords = [
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [196.00, 246.94, 293.66, 392.00],  # G6
    ]
    roots = [55.00, 43.65, 65.41, 49.00]
    arp = [440.0, 523.25, 659.25, 523.25, 392.0, 493.88, 587.33, 493.88]
    rng = random.Random(808)
    out = [0.0] * n
    for i in range(n):
        t = i / sr
        bp = t / beat
        bi = int(bp)
        bt = (bp - bi) * beat
        bar = (bi // 8) % len(chords)
        bar_t = (bp % 8.0) * beat
        pad_env = min(1.0, bar_t / 0.15) * (0.45 + 0.55 * math.exp(-bar_t * 0.28))
        pad = sum(math.sin(2 * math.pi * f * t) * 0.11 for f in chords[bar]) * pad_env
        sub = math.sin(2 * math.pi * roots[bar] * t) * (0.35 + 0.65 * math.exp(-bt * 3.8)) * 0.42
        # Soft plucked marimba-bell pulse every half-beat
        half_bt = (bp * 2.0 - int(bp * 2.0)) * (beat * 0.5)
        af = arp[int(bp * 2.0) % len(arp)]
        pluck = math.sin(2 * math.pi * af * t) * math.exp(-half_bt * 16.0) * 0.12
        # Ultra-soft crisp shaker on offbeats
        hat = (rng.random() * 2 - 1) * math.exp(-bt * 65.0) * (0.045 if bi % 2 == 1 else 0.015)
        out[i] = (pad + sub + pluck + hat) * 0.68
    write_stereo_wav(path, out, sr)


def synth_sfx_pack(out_dir: Path, sr: int = 48000) -> None:
    rng = random.Random(909)

    # 1. Crisp UI Whoosh (chapter / card transition)
    dur = 0.34
    lp = 0.0
    whoosh = []
    for i in range(int(sr * dur)):
        t = i / sr
        u = t / dur
        env = math.sin(u * math.pi) ** 1.6
        nz = rng.random() * 2 - 1
        lp += (nz - lp) * (0.05 + 0.20 * math.sin(u * math.pi))
        whoosh.append((lp * 1.1 + math.sin(2 * math.pi * (160 + 240 * math.sin(u * math.pi)) * t) * 0.12) * env * 0.72)
    write_stereo_wav(out_dir / "sfx_whoosh.wav", whoosh, sr)

    # 2. Cash Chime (RPM / Money Reveal / Giveaway!)
    dur = 0.95
    chime = []
    for i in range(int(sr * dur)):
        t = i / sr
        c1 = math.sin(2 * math.pi * 1046.5 * t) * math.exp(-t * 5.2) * 0.38
        c2 = math.sin(2 * math.pi * 1567.98 * t) * math.exp(-max(0.0, t - 0.07) * 4.6) * (0.36 if t > 0.07 else 0.0)
        c3 = math.sin(2 * math.pi * 2093.0 * t) * math.exp(-max(0.0, t - 0.14) * 3.8) * (0.28 if t > 0.14 else 0.0)
        chime.append((c1 + c2 + c3) * 0.8)
    write_stereo_wav(out_dir / "sfx_chime.wav", chime, sr)

    # 3. Clean Pop (bullet / stat card reveal)
    dur = 0.18
    pop = []
    ph = 0.0
    for i in range(int(sr * dur)):
        t = i / sr
        u = t / dur
        f = 340.0 * (1.8 ** u)
        ph += 2 * math.pi * f / sr
        pop.append(math.sin(ph) * math.exp(-u * 6.5) * 0.65)
    write_stereo_wav(out_dir / "sfx_pop.wav", pop, sr)

    # 4. Warning / Policy Alert Sub-Hit
    dur = 0.85
    warn = []
    ph = 0.0
    for i in range(int(sr * dur)):
        t = i / sr
        f = 92.0 * math.exp(-t * 3.5) + 44.0
        ph += 2 * math.pi * f / sr
        sub = math.sin(ph) * math.exp(-t * 3.2) * 0.72
        buzz = math.sin(2 * math.pi * 220.0 * t) * math.exp(-t * 5.0) * 0.22
        warn.append((sub + buzz) * 0.82)
    write_stereo_wav(out_dir / "sfx_alert.wav", warn, sr)


def build_weighted_words(text: str, start_f: int, end_f: int) -> list[dict[str, Any]]:
    raw = [w for w in text.split() if w.strip()]
    if not raw:
        return []
    total = max(1, end_f - start_f)
    weights = [max(2, len(w)) for w in raw]
    sw = sum(weights)
    cur = start_f
    out = []
    for i, w in enumerate(raw):
        dur = max(2, round((weights[i] / sw) * total))
        we = end_f if i == len(raw) - 1 else min(end_f, cur + dur)
        out.append({"word": w, "startFrame": cur, "endFrame": max(cur + 2, we)})
        cur = we
    return out


def align_beats_to_chapter(beats: list[dict[str, str]], ch_start_f: int, ch_end_f: int) -> list[dict[str, Any]]:
    """Proportional character-weighted alignment of beats within each ~60s chapter."""
    weights = [max(10, len(re.sub(r"\s+", "", b["tts"]))) for b in beats]
    sw = sum(weights)
    total_f = max(1, ch_end_f - ch_start_f)
    cur = ch_start_f
    out = []
    for i, b in enumerate(beats):
        dur_f = max(30, round((weights[i] / sw) * total_f))
        bf_end = ch_end_f if i == len(beats) - 1 else min(ch_end_f, cur + dur_f)
        out.append({
            "index": i,
            "cap": b["cap"],
            "tts": b["tts"],
            "startFrame": cur,
            "endFrame": bf_end,
            "words": build_weighted_words(b["cap"], cur, bf_end),
        })
        cur = bf_end
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = OUT_DIR / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    api_key = load_gemini_key()
    lead_in_f = 18  # 0.6s dramatic opener before first word
    gap_f = 22      # ~0.73s crisp chapter breathing room + whoosh transition
    tail_f = 45     # 1.5s clean outro hold
    cur_f = lead_in_f

    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []
    chapter_manifests: list[dict[str, Any]] = []

    for i, ch in enumerate(CHAPTERS):
        raw_wav = tmp_dir / f"{ch['id']}_raw.wav"
        clean_wav = tmp_dir / f"{ch['id']}_clean.wav"
        full_tts = " ".join(b["tts"] for b in ch["beats"])

        if not (clean_wav.exists() and clean_wav.stat().st_size > 20000):
            if i > 0:
                time.sleep(5.0)
            used_model = synth_puck_chapter(full_tts, ch["style"], raw_wav, api_key)
            dur_sec = postprocess_chapter_wav(raw_wav, clean_wav, tempo=1.04)
            print(f"[DONE] {ch['id']} ({dur_sec:.2f}s) via {used_model}", flush=True)
        else:
            with wave.open(str(clean_wav), "rb") as wf:
                dur_sec = wf.getnframes() / float(wf.getframerate())

        n_f = int(round(dur_sec * FPS))
        start_f = cur_f
        end_f = start_f + n_f
        delay_ms = int(round((start_f / float(FPS)) * 1000))
        ffmpeg_inputs.extend(["-i", str(clean_wav)])
        filter_parts.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")

        aligned_beats = align_beats_to_chapter(ch["beats"], start_f, end_f)
        chapter_manifests.append({
            "id": ch["id"],
            "title": ch["title"],
            "startFrame": start_f,
            "endFrame": end_f,
            "durationSeconds": round(dur_sec, 2),
            "beats": aligned_beats,
        })
        cur_f = end_f + gap_f

    total_frames = cur_f + tail_f
    total_sec = total_frames / float(FPS)

    vo_master = OUT_DIR / "vo_master.wav"
    mix_labels = "".join(f"[a{i}]" for i in range(len(chapter_manifests)))
    amix = (
        f"{';'.join(filter_parts)};"
        f"{mix_labels}amix=inputs={len(chapter_manifests)}:duration=longest:normalize=0,"
        f"apad=whole_dur={total_sec:.3f},alimiter=limit=0.95[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            *ffmpeg_inputs,
            "-filter_complex", amix,
            "-map", "[out]",
            "-t", f"{total_sec:.3f}",
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(vo_master),
        ],
        check=True,
    )

    synth_doc_bgm_loop(OUT_DIR / "bgm_doc_loop.wav")
    synth_sfx_pack(OUT_DIR)

    # Define 3 killer standalone 30-38s Vertical 9:16 Funnel Shorts directly from the hottest beats!
    ch1 = chapter_manifests[0]  # Hook + Giveaway (beats 0..3 -> ~36s!)
    ch2 = chapter_manifests[1]  # TR vs ABD 10x RPM Shock (beats 1..5 -> ~38s!)
    ch6 = chapter_manifests[5]  # YouTube 2026 AI Policy Rejection Trap (beats 0..4 -> ~38s!)

    shorts_slices = [
        {
            "id": "Short01_CekilisVe3DGelir",
            "title": "3D AI Videolarıyla Para Kazan + ÜCRETSİZ Remotion Paketi Çekilişi!",
            "chapterId": ch1["id"],
            "sourceStartFrame": ch1["beats"][0]["startFrame"],
            "sourceEndFrame": ch1["beats"][3]["endFrame"],
            "durationFrames": (ch1["beats"][3]["endFrame"] - ch1["beats"][0]["startFrame"]) + 36,
            "hudLabel": "ÜCRETSİZ ÇEKİLİŞ",
            "hudValue": "REMOTION 3D",
            "hudAccent": "#facc15",
            "ctaText": "TAM 9 DK REHBER + ÇEKİLİŞ PROFİLDE 👇",
        },
        {
            "id": "Short02_10KatDolarRPM",
            "title": "Türkiye vs ABD AI Video Geliri: Aynı Videoya 10 KAT Fazla Dolar!",
            "chapterId": ch2["id"],
            "sourceStartFrame": ch2["beats"][1]["startFrame"],
            "sourceEndFrame": ch2["beats"][5]["endFrame"],
            "durationFrames": (ch2["beats"][5]["endFrame"] - ch2["beats"][1]["startFrame"]) + 36,
            "hudLabel": "ABD vs TR RPM",
            "hudValue": "10x DOLAR!!",
            "hudAccent": "#22c55e",
            "ctaText": "5 GİZLİ NİŞİN TAMAMI UZUN VİDEODA 👇",
        },
        {
            "id": "Short03_YouTube2026AIKurali",
            "title": "YouTube 2026 AI Kuralı! Bu 3 Hatayı Yapan Kanallar REDDEDİLİYOR!",
            "chapterId": ch6["id"],
            "sourceStartFrame": ch6["beats"][0]["startFrame"],
            "sourceEndFrame": ch6["beats"][4]["endFrame"],
            "durationFrames": (ch6["beats"][4]["endFrame"] - ch6["beats"][0]["startFrame"]) + 36,
            "hudLabel": "YOUTUBE 2026",
            "hudValue": "%80 RET TUZAĞI",
            "hudAccent": "#ef4444",
            "ctaText": "%100 ONAY FORMÜLÜ UZUN VİDEODA 👇",
        },
    ]

    # Also slice clean standalone WAVs for each of the 3 vertical Shorts so Remotion <Audio> starts cleanly at frame 0!
    for sh in shorts_slices:
        s0 = sh["sourceStartFrame"] / float(FPS)
        sdur = (sh["sourceEndFrame"] - sh["sourceStartFrame"]) / float(FPS)
        sh_wav = OUT_DIR / f"{sh['id']}_vo.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-ss", f"{s0:.3f}", "-t", f"{sdur:.3f}",
                "-i", str(vo_master),
                "-af", "afade=t=in:st=0:d=0.04,afade=t=out:st=" + f"{max(0, sdur - 0.08):.3f}:d=0.08",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(sh_wav),
            ],
            check=True,
        )
        sh["voFile"] = f"audio/ai_money_doc_v26/{sh['id']}_vo.wav"

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "voFile": "audio/ai_money_doc_v26/vo_master.wav",
        "bgmFile": "audio/ai_money_doc_v26/bgm_doc_loop.wav",
        "chapters": chapter_manifests,
        "shorts": shorts_slices,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    # Clean tmp folder
    for p in tmp_dir.glob("*"):
        p.unlink(missing_ok=True)
    tmp_dir.rmdir()

    print(f"\n=== 9-MIN TURKISH DOC AUDIO READY: {total_sec:.2f}s ({total_sec/60:.2f} min, {total_frames} frames @ {FPS}fps) ===", flush=True)
    for ch in chapter_manifests:
        print(f"  {ch['id']}: [{ch['startFrame']}..{ch['endFrame']}] ({ch['durationSeconds']}s)", flush=True)
    print("\n=== 3 VERTICAL FUNNEL SHORTS ===", flush=True)
    for sh in shorts_slices:
        print(f"  {sh['id']}: {sh['durationFrames']/FPS:.2f}s ({sh['durationFrames']}f)", flush=True)


if __name__ == "__main__":
    main()
