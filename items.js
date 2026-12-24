// [ಕನ್ನಡ, English, हिंदी]
self.JITEMS='ಸರ,Chain,चेन|ತಾಳಿ,Thali / Mangalsutra,मंगलसूत्र|ತಾಳಿ ಚೈನ್,Thali Chain,मंगलसूत्र चेन|ಉಂಗುರ,Ring,अंगूठी|ನೆಕ್ಲೇಸ್,Necklace,हार|ಹಾರ,Long Haram,रानी हार|ಚೋಕರ್,Choker,चोकर|ಬಳೆ,Bangle,चूड़ी|ಕಡಗ,Kada,कड़ा|ಬ್ರೇಸ್‌ಲೆಟ್,Bracelet,ब्रेसलेट|ಓಲೆ,Ear Stud,टॉप्स|ಜುಮುಕಿ,Jhumka,झुमका|ಮಾಟಿ,Ear Chain (Mati),कान की चेन|ಮೂಗುತಿ,Nose Pin,नथ|ಪೆಂಡೆಂಟ್,Pendant,पेंडेंट|ಡಾಬು,Waist Belt,कमरबंद|ವಂಕಿ,Vanki / Armlet,बाजूबंद|ಬೈತಲೆ ಬೊಟ್ಟು,Maang Tikka,मांग टीका|ಕಾಲುಂಗುರ,Toe Ring,बिछिया|ಕಾಲ್ಗೆಜ್ಜೆ,Anklet,पायल|ಉಡುದಾರ,Waist Chain,करधनी|ನಾಣ್ಯ,Coin,सिक्का|ಗಟ್ಟಿ,Bar / Biscuit,बिस्किट|ಪೂಜಾ ಸಾಮಾನು,Pooja Articles,पूजा सामग्री|ದೀಪ,Lamp,दीया|ತಟ್ಟೆ,Plate,थाली|ಲೋಟ,Tumbler,गिलास|ಬಟ್ಟಲು,Bowl,कटोरी|ಹಳೆಯ ಚಿನ್ನ,Old Gold,पुराना सोना'.split('|').map(x=>x.split(','));
self.JMETALS=['ಚಿನ್ನ','ಬೆಳ್ಳಿ'];
self.JCT=['ಬಿಡಿ ವಜ್ರ','ಬಿಡಿ ಕಲ್ಲು'];
// metal names: [English, हिंदी]
self.JML={'ಚಿನ್ನ':['Gold','सोना'],'ಬೆಳ್ಳಿ':['Silver','चांदी'],'ಪ್ಲಾಟಿನಂ':['Platinum','प्लैटिनम'],'ಬಿಡಿ ವಜ್ರ':['Loose Diamond','खुला हीरा'],'ಬಿಡಿ ಕಲ್ಲು':['Loose Stone','खुला रत्न'],'ಮುತ್ತು':['Pearl','मोती'],'ಹವಳ':['Coral','मूंगा']};
self.JL=m=>{const l=typeof LANG!='undefined'?LANG:'kn';return JML[m]&&l!='kn'?JML[m][l=='hi'?1:0]:m};
// staff page: show the metal names in 3 languages
addEventListener('DOMContentLoaded',()=>{const s=document.getElementById('mt');if(!document.getElementById('login')||!s)return;
 const f=()=>[...s.options].forEach(o=>{if(o.textContent!==JL(o.value))o.textContent=JL(o.value)});new MutationObserver(f).observe(s,{childList:true});f()});
