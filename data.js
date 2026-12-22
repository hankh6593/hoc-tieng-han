// Dữ liệu: chữ cái, thứ tự nét, bài học chữ, từ vựng.
// Chữ: [chữ, cách đọc gần đúng, ghi chú]. Thứ tự trong CONS và VOWS theo Unicode, dùng để ghép âm tiết.
const CONS=[['ㄱ','k nhẹ','giữa hai nguyên âm đọc như g'],['ㄲ','c căng','như “c” trong “ca”, giữ hơi'],['ㄴ','n',''],['ㄷ','t nhẹ','giữa hai nguyên âm đọc như đ'],['ㄸ','t căng','như “t” trong “ta”, giữ hơi'],['ㄹ','r','cuối âm tiết đọc như l'],['ㅁ','m',''],['ㅂ','p nhẹ','giữa hai nguyên âm đọc như b'],['ㅃ','p căng','mím môi chặt, không bật hơi'],['ㅅ','x','trước ㅣ đọc gần như “sh”'],['ㅆ','x căng','mạnh và gắt hơn ㅅ'],['ㅇ','không đọc','cuối âm tiết đọc là ng'],['ㅈ','ch nhẹ','giữa hai nguyên âm gần “j” tiếng Anh'],['ㅉ','ch căng','như “ch” trong “cha”, giữ hơi'],['ㅊ','ch bật hơi','đẩy hơi mạnh'],['ㅋ','k bật hơi','đẩy hơi mạnh, không phải “kh” Việt'],['ㅌ','th','như “th” trong “thu”'],['ㅍ','p bật hơi','hai môi chạm nhau rồi bật hơi'],['ㅎ','h','giữa từ rất nhẹ']];
const VOWS=[['ㅏ','a',''],['ㅐ','e','ngày nay gần như giống ㅔ'],['ㅑ','ya',''],['ㅒ','ye','ít gặp'],['ㅓ','ơ mở','giữa “ơ” và “o”'],['ㅔ','ê','ngày nay gần như giống ㅐ'],['ㅕ','yơ',''],['ㅖ','yê',''],['ㅗ','ô',''],['ㅘ','oa','ㅗ + ㅏ'],['ㅙ','oe','ㅗ + ㅐ'],['ㅚ','uê','đọc gần như ㅙ, ㅞ'],['ㅛ','yô',''],['ㅜ','u',''],['ㅝ','uơ','ㅜ + ㅓ'],['ㅞ','uê','ㅜ + ㅔ, ít gặp'],['ㅟ','uy','ㅜ + ㅣ'],['ㅠ','yu',''],['ㅡ','ư',''],['ㅢ','ưi','ㅡ + ㅣ'],['ㅣ','i','']];
// Patchim: chữ -> [chỉ số Unicode, âm đọc]
const FINS={'ㄱ':[1,'k'],'ㄲ':[2,'k'],'ㄴ':[4,'n'],'ㄷ':[7,'t'],'ㄹ':[8,'l'],'ㅁ':[16,'m'],'ㅂ':[17,'p'],'ㅅ':[19,'t'],'ㅆ':[20,'t'],'ㅇ':[21,'ng'],'ㅈ':[22,'t'],'ㅊ':[23,'t'],'ㅋ':[24,'k'],'ㅌ':[25,'t'],'ㅍ':[26,'p'],'ㅎ':[27,'t']};
const LESSONS=[
{id:'c1',name:'10 nguyên âm cơ bản',note:'Thêm một nét ngắn là thêm âm “y” ở đầu.',set:'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'},
{id:'c2',name:'10 phụ âm cơ bản',note:'Đứng đầu từ đọc nhẹ, giữa hai nguyên âm nhiều chữ đổi âm.',set:'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ'},
{id:'c3',name:'Phụ âm bật hơi và phụ âm căng',note:'Bật hơi: đặt tay trước miệng sẽ thấy hơi. Căng: giữ hơi lại, giọng gắt.',set:'ㅋㅌㅍㅊㄲㄸㅃㅆㅉ'},
{id:'c4',name:'11 nguyên âm ghép',note:'Hầu hết là hai nguyên âm đọc liền nhau.',set:'ㅐㅔㅒㅖㅘㅙㅚㅝㅞㅟㅢ'},
{id:'c5',name:'Patchim, phụ âm cuối',note:'Có nhiều chữ nhưng chỉ có 7 âm cuối: k, n, t, l, m, p, ng.',set:'ㄱㄲㅋㄴㄷㅅㅆㅈㅊㅌㅎㄹㅁㅂㅍㅇ',fin:true}];
// Nét viết trong khung 100x100, đúng thứ tự. 'O x y r' là vòng tròn viết ngược chiều kim đồng hồ.
const H=(x1,x2,y)=>[[x1,y],[x2,y]],L=(x,y1,y2)=>[[x,y1],[x,y2]];
const STROKES={
'ㄱ':[[[20,25],[78,25],[72,85]]],'ㄴ':[[[25,20],[25,78],[82,78]]],'ㄷ':[H(22,80,22),[[22,22],[22,78],[82,78]]],
'ㄹ':[[[22,18],[78,18],[78,48]],H(22,78,48),[[22,48],[22,82],[82,82]]],
'ㅁ':[L(24,22,80),[[24,22],[78,22],[78,80]],H(24,78,80)],'ㅂ':[L(25,18,80),L(76,18,80),H(25,76,48),H(25,76,80)],
'ㅅ':[[[50,18],[20,82]],[[45,42],[80,82]]],'ㅇ':['O 50 50 30'],'ㅈ':[[[20,25],[78,25],[20,84]],[[52,54],[82,84]]],
'ㅊ':[L(50,6,18),[[20,30],[78,30],[20,86]],[[52,58],[82,86]]],'ㅋ':[[[20,22],[78,22],[72,85]],H(20,75,52)],
'ㅌ':[H(22,80,20),H(22,78,49),[[22,20],[22,80],[82,80]]],'ㅍ':[H(15,85,22),L(36,22,78),L(64,22,78),H(12,88,78)],
'ㅎ':[L(50,6,18),H(18,82,30),'O 50 62 22'],
'ㅏ':[L(42,10,90),H(42,72,50)],'ㅑ':[L(42,10,90),H(42,72,38),H(42,72,62)],'ㅓ':[H(26,58,50),L(58,10,90)],'ㅕ':[H(26,58,38),H(26,58,62),L(58,10,90)],
'ㅗ':[L(50,30,66),H(12,88,66)],'ㅛ':[L(36,30,66),L(64,30,66),H(12,88,66)],'ㅜ':[H(12,88,36),L(50,36,76)],'ㅠ':[H(12,88,36),L(36,36,76),L(64,36,76)],
'ㅡ':[H(12,88,50)],'ㅣ':[L(50,10,90)],
'ㅐ':[L(32,14,86),H(32,64,50),L(64,8,92)],'ㅒ':[L(32,14,86),H(32,64,38),H(32,64,62),L(64,8,92)],
'ㅔ':[H(18,46,50),L(46,14,86),L(70,8,92)],'ㅖ':[H(18,46,38),H(18,46,62),L(46,14,86),L(70,8,92)]};
{const put=(k,sx,sy,dx,dy)=>STROKES[k].map(s=>s.map(([x,y])=>[x*sx+dx,y*sy+dy]));
for(const[d,b]of[['ㄲ','ㄱ'],['ㄸ','ㄷ'],['ㅃ','ㅂ'],['ㅆ','ㅅ'],['ㅉ','ㅈ']])STROKES[d]=[...put(b,.52,.9,-3,5),...put(b,.52,.9,46,5)];
for(const[d,a,b]of[['ㅘ','ㅗ','ㅏ'],['ㅙ','ㅗ','ㅐ'],['ㅚ','ㅗ','ㅣ'],['ㅝ','ㅜ','ㅓ'],['ㅞ','ㅜ','ㅔ'],['ㅟ','ㅜ','ㅣ'],['ㅢ','ㅡ','ㅣ']])
 STROKES[d]=[...put(a,.6,.7,0,a==='ㅡ'?40:a==='ㅗ'?28:8),...put(b,.6,1,b==='ㅣ'?46:b==='ㅏ'?36:40,0)]}
// Từ: Hàn|nghĩa|câu ví dụ|dịch câu|Hán Việt (nếu có)
const THEMES=[
['Chào hỏi',`안녕하세요|xin chào|안녕하세요? 저는 민수예요.|Xin chào. Tôi là Minsu.|
감사합니다|cảm ơn|도와주셔서 감사합니다.|Cảm ơn vì đã giúp tôi.|cảm tạ
죄송합니다|xin lỗi|늦어서 죄송합니다.|Xin lỗi vì đến muộn.|
네|vâng, dạ|네, 저는 학생이에요.|Vâng, tôi là học sinh.|
아니요|không|아니요, 저는 학생이 아니에요.|Không, tôi không phải học sinh.|
저|tôi (lịch sự)|저는 베트남 사람이에요.|Tôi là người Việt Nam.|
이름|tên|이름이 뭐예요?|Bạn tên là gì?|
사람|người|저 사람은 누구예요?|Người kia là ai?|
한국|Hàn Quốc|저는 한국에 가고 싶어요.|Tôi muốn đi Hàn Quốc.|Hàn Quốc
베트남|Việt Nam|베트남 음식을 좋아해요.|Tôi thích món ăn Việt Nam.|`],
['Gia đình và mọi người',`가족|gia đình|우리 가족은 네 명이에요.|Gia đình tôi có bốn người.|gia tộc
아버지|bố|아버지는 회사에 가요.|Bố đi làm ở công ty.|
어머니|mẹ|어머니는 집에 있어요.|Mẹ ở nhà.|
형|anh trai (em trai gọi)|형은 대학생이에요.|Anh trai tôi là sinh viên.|huynh
오빠|anh trai (em gái gọi)|오빠는 키가 커요.|Anh trai tôi cao.|
누나|chị gái (em trai gọi)|누나는 책을 읽어요.|Chị gái tôi đọc sách.|
언니|chị gái (em gái gọi)|언니는 커피를 마셔요.|Chị gái tôi uống cà phê.|
동생|em trai, em gái|동생은 열 살이에요.|Em tôi mười tuổi.|đồng sinh
친구|bạn bè|친구를 만나요.|Tôi gặp bạn.|thân cựu
아이|đứa trẻ|아이가 우유를 마셔요.|Đứa trẻ uống sữa.|`],
['Số và thời gian',`하나|một|커피 하나 주세요.|Cho tôi một cà phê.|
둘|hai|아이가 둘 있어요.|Tôi có hai đứa con.|
셋|ba|하나, 둘, 셋!|Một, hai, ba!|
오늘|hôm nay|오늘 날씨가 좋아요.|Hôm nay thời tiết đẹp.|
내일|ngày mai|내일 친구를 만나요.|Ngày mai tôi gặp bạn.|lai nhật
어제|hôm qua|어제 영화를 봤어요.|Hôm qua tôi đã xem phim.|
지금|bây giờ|지금 몇 시예요?|Bây giờ là mấy giờ?|
아침|buổi sáng, bữa sáng|아침에 운동을 해요.|Buổi sáng tôi tập thể dục.|
저녁|buổi tối, bữa tối|저녁에 한국어를 공부해요.|Buổi tối tôi học tiếng Hàn.|
주말|cuối tuần|주말에 집에서 쉬어요.|Cuối tuần tôi nghỉ ở nhà.|chu mạt`],
['Ăn uống',`밥|cơm|저는 밥을 먹어요.|Tôi ăn cơm.|
물|nước|물 좀 주세요.|Cho tôi xin nước.|
우유|sữa|아침에 우유를 마셔요.|Buổi sáng tôi uống sữa.|ngưu nhũ
커피|cà phê|커피를 좋아해요?|Bạn có thích cà phê không?|
빵|bánh mì|빵이 맛있어요.|Bánh mì ngon.|
고기|thịt|저는 고기를 안 먹어요.|Tôi không ăn thịt.|
과일|hoa quả|과일을 사고 싶어요.|Tôi muốn mua hoa quả.|
김치|kim chi|김치가 조금 매워요.|Kim chi hơi cay.|
음식|món ăn|한국 음식을 자주 먹어요.|Tôi hay ăn món Hàn.|ẩm thực
식당|nhà hàng, quán ăn|식당에서 점심을 먹어요.|Tôi ăn trưa ở quán ăn.|thực đường`],
['Nơi chốn',`집|nhà|집에 가요.|Tôi đi về nhà.|
학교|trường học|학교에서 친구를 만나요.|Tôi gặp bạn ở trường.|học hiệu
회사|công ty|회사가 멀어요.|Công ty ở xa.|hội xã
병원|bệnh viện|병원이 어디에 있어요?|Bệnh viện ở đâu?|bệnh viện
은행|ngân hàng|은행은 우체국 옆에 있어요.|Ngân hàng ở cạnh bưu điện.|ngân hàng
시장|chợ|시장에서 과일을 사요.|Tôi mua hoa quả ở chợ.|thị trường
공원|công viên|공원에서 산책해요.|Tôi đi dạo ở công viên.|công viên
화장실|nhà vệ sinh|화장실이 어디예요?|Nhà vệ sinh ở đâu?|
도서관|thư viện|도서관에서 책을 읽어요.|Tôi đọc sách ở thư viện.|đồ thư quán
바다|biển|여름에 바다에 가요.|Mùa hè tôi đi biển.|`],
['Động từ',`가다|đi|저는 학교에 가요.|Tôi đi đến trường.|
오다|đến|친구가 집에 와요.|Bạn tôi đến nhà.|
먹다|ăn|같이 점심을 먹어요.|Cùng ăn trưa nhé.|
마시다|uống|저는 물을 마셔요.|Tôi uống nước.|
보다|xem, nhìn|저는 드라마를 봐요.|Tôi xem phim truyền hình.|
듣다|nghe|저는 음악을 들어요.|Tôi nghe nhạc.|
읽다|đọc|매일 책을 읽어요.|Tôi đọc sách mỗi ngày.|
쓰다|viết|한국어로 편지를 써요.|Tôi viết thư bằng tiếng Hàn.|
자다|ngủ|저는 열한 시에 자요.|Tôi ngủ lúc mười một giờ.|
공부하다|học|저는 한국어를 공부해요.|Tôi học tiếng Hàn.|`],
['Tính từ',`좋다|tốt, thích|이 노래가 정말 좋아요.|Bài hát này thật hay.|
크다|to, lớn|학교가 아주 커요.|Trường rất lớn.|
작다|nhỏ|제 방은 작아요.|Phòng tôi nhỏ.|
많다|nhiều|시장에 사람이 많아요.|Chợ có nhiều người.|
맛있다|ngon|이 김치가 맛있어요.|Kim chi này ngon.|
비싸다|đắt|이 가방은 너무 비싸요.|Cái túi này đắt quá.|
싸다|rẻ|시장 과일이 싸요.|Hoa quả ở chợ rẻ.|
재미있다|thú vị, hay|한국 드라마가 재미있어요.|Phim Hàn hay.|
어렵다|khó|문법이 조금 어려워요.|Ngữ pháp hơi khó.|
바쁘다|bận|오늘은 정말 바빠요.|Hôm nay tôi rất bận.|`],
['Đồ vật',`책|sách|이 책은 재미있어요.|Quyển sách này hay.|sách
가방|túi, cặp|가방에 책이 있어요.|Trong cặp có sách.|
전화|điện thoại, cuộc gọi|친구에게 전화를 해요.|Tôi gọi điện cho bạn.|điện thoại
컴퓨터|máy tính|컴퓨터로 공부해요.|Tôi học bằng máy tính.|
시계|đồng hồ|이 시계는 비싸요.|Đồng hồ này đắt.|thời kế
의자|ghế|의자가 두 개 있어요.|Có hai cái ghế.|ỷ tử
옷|quần áo|새 옷을 샀어요.|Tôi đã mua quần áo mới.|
모자|mũ|모자를 써요.|Tôi đội mũ.|mạo tử
돈|tiền|지금 돈이 없어요.|Bây giờ tôi không có tiền.|
우산|ô, dù|우산이 있어요?|Bạn có ô không?|vũ tản`],
['Đi lại và thời tiết',`버스|xe buýt|버스를 타요.|Tôi đi xe buýt.|
지하철|tàu điện ngầm|지하철이 빨라요.|Tàu điện ngầm nhanh.|địa hạ thiết
택시|taxi|택시를 탈까요?|Mình đi taxi nhé?|
비행기|máy bay|비행기로 한국에 가요.|Tôi đi Hàn Quốc bằng máy bay.|phi hành cơ
길|đường|이 길로 가세요.|Hãy đi đường này.|
지도|bản đồ|지도를 보세요.|Hãy xem bản đồ.|địa đồ
날씨|thời tiết|날씨가 어때요?|Thời tiết thế nào?|
비|mưa|지금 비가 와요.|Bây giờ trời mưa.|
눈|tuyết; mắt|겨울에 눈이 와요.|Mùa đông có tuyết rơi.|
여행|du lịch|저는 여행을 좋아해요.|Tôi thích du lịch.|lữ hành`],
['Trường học và công việc',`학생|học sinh|저는 학생이에요.|Tôi là học sinh.|học sinh
선생님|thầy cô giáo|선생님은 한국 사람이에요.|Cô giáo là người Hàn Quốc.|tiên sinh
회사원|nhân viên công ty|제 친구는 회사원이에요.|Bạn tôi là nhân viên công ty.|hội xã viên
의사|bác sĩ|의사가 병원에서 일해요.|Bác sĩ làm việc ở bệnh viện.|y sư
가수|ca sĩ|이 가수를 좋아해요.|Tôi thích ca sĩ này.|ca thủ
일|công việc|오늘 일이 많아요.|Hôm nay nhiều việc.|
시험|kỳ thi|내일 시험이 있어요.|Ngày mai có bài thi.|thí nghiệm
숙제|bài tập về nhà|저녁에 숙제를 해요.|Buổi tối tôi làm bài tập.|túc đề
질문|câu hỏi|질문이 있어요?|Bạn có câu hỏi không?|chất vấn
한국어|tiếng Hàn|한국어가 재미있어요.|Tiếng Hàn thú vị.|Hàn Quốc ngữ`]
].map(([name,s])=>({name,words:s.trim().split('\n').map(l=>{const[ko,vi,ex,exv,hv]=l.split('|');return{ko,vi,ex,exv,hv:hv||''}})}));
