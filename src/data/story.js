// 등원 전·하원 후 이야기: 동화 장면(그림·글·녹음)과 할 일 카드.
// 글은 문서/쿠니처럼-할래-대사.md 와 같아야 한다 (tests/unit/story.test.js 가 맞는지 확인한다).
// 장면 id = 녹음 id = 그림 이름(public/images/scenes/<id>.webp). 카드 녹음은 card-<id>.

// 장면 쪽은 4컷 만화 한 장(public/images/comics/<id>.webp, 말풍선 대사가 그림에 들어 있음)
// 만화는 자료실/이미지-원본/쿠니처럼-할래/만화-대사넣기.py 로 만든다.
const scene = (id, kuni, text, card) => Object.freeze({ id, kuni, text, card });

export const STORIES = Object.freeze({
  am: Object.freeze({
    id: 'am',
    title: '등원 전',
    intro: Object.freeze({ menu: 'menu-am', show: 'order-show-am', room: 'room-am', kuni: 'kuni-stretch' }),
    cover: scene('am-cover', null, '좋은 아침! 나는 쿠니야. 오늘은 친구들 만나러 가는 날! 우리 같이 준비하자!'),
    ask: scene('am-ask', 'kuni-point', '준비 끝! 너는 아침에 뭐부터 해? 너의 순서를 만들어 볼까?'),
    checkDone: 'check-done-am',
    scenes: Object.freeze([
      scene('am-wake', 'kuni-stretch', '아함, 하아암~ 하품도 한 번! 두 팔을 쭈욱 펴서 기지개를 켜. 발끝도 쭈욱! 잠이 스르르 달아났어. 아이, 개운해!', '기지개 켜기'),
      scene('am-bed', 'kuni-bed-make', '이불이 꼬깃꼬깃하네. 이불 끝을 잡고 쓱쓱 펴 보자. 베개도 제자리에 톡! 영차영차, 나도 할 수 있어!', '이불 정리하기'),
      scene('am-toilet', 'kuni-potty-sit', '쉬가 마려우면 참지 말고 화장실로 가자. 바지랑 팬티를 내리고 변기에 앉아서 쉬~. 팬티랑 바지를 다시 잘 올려 입고, 뚜껑을 닫고 물을 쏴아 내리자. 그리고 비누로 손을 뽀득뽀득! 물에 거품을 깨끗이 헹구고 수건으로 닦으면 끝!', '화장실 가기'),
      scene('am-face', 'kuni-facewash', '세수하기 전에 손부터 깨끗이 씻자. 소매를 쭉 걷어 올려. 두 손에 물을 담아서 찰박찰박! 이마도, 볼도, 코도, 턱도 살살 씻어. 물을 꼭 잠그고 수건으로 톡톡 닦자. 얼굴이 상쾌해!', '세수하기'),
      scene('am-eat', 'kuni-breakfast', '손을 씻고 의자에 바르게 앉자. 잘 먹겠습니다! 밥 한 입, 반찬도 골고루. 꼭꼭 씹어서 꿀꺽. 잘 먹었습니다!', '밥 먹기'),
      scene('am-brush', 'kuni-brush-1', '이제 이를 닦자. 치약은 콩만큼 콕! 윗니 치카치카, 아랫니 치카치카. 바깥쪽도, 안쪽도 쓱쓱. 어금니랑 혀도 살살 닦아. 거품은 삼키지 말고 퉤! 물로 헹구면 이가 반짝반짝!', '양치하기'),
      scene('am-dress', 'kuni-dress-pants', '오늘 입을 옷을 꺼내 보자. 머리 먼저 쏙! 두 팔도 쏙쏙! 두 다리도 쑥쑥! 양말까지 쭈~욱 올려 신어 볼까? 짜잔, 다 입었다!', '옷 입기'),
      scene('am-bag', 'kuni-dress-bag', '이제 가방을 챙기자. 지퍼를 쭈욱 열고 물병을 쏙! 손수건도 쏙! 알림장도 쏙! 지퍼를 닫고 가방을 양쪽 어깨에 척 메. 영차영차, 나도 할 수 있어!', '가방 챙기기'),
      scene('am-shoes', 'kuni-dress-shoes', '현관에 앉아서 신발에 발을 쏙! 어라? 발이 좀 이상해. 왼발이랑 오른발이 바뀌었네. 히히, 다시 바꿔 신자. 이제 됐다! 다녀오겠습니다!', '신발 신기'),
    ]),
  }),
  pm: Object.freeze({
    id: 'pm',
    title: '하원 후',
    intro: Object.freeze({ menu: 'menu-pm', show: 'order-show-pm', room: 'room-pm', kuni: 'kuni-wave' }),
    cover: scene('pm-cover', null, '다녀왔습니다! 우리 집이다! 이제 뭐부터 할까?'),
    ask: scene('pm-ask', 'kuni-point', '너는 집에 오면 뭐부터 해? 너의 순서를 만들어 볼까?'),
    checkDone: 'check-done-pm',
    scenes: Object.freeze([
      scene('pm-shoes', 'kuni-shoes-tidy', '집에 왔으면 신발을 벗어 보자. 두 짝을 나란히 나란히 놓아. 그러면 걸려 넘어지지 않아. 영차영차, 나도 할 수 있어!', '신발 정리하기'),
      scene('pm-handwash', 'kuni-handwash-1', '밖에서 놀다 온 손에는 세균이 있어. 소매를 걷고 물을 틀어 비누 거품 보글보글! 손바닥, 손등, 손가락 사이도 쓱쓱 싹싹. 엄지는 빙글빙글, 손톱 밑은 콕콕! 노래를 두 번 부를 동안 뽀득뽀득! 물로 깨끗이 쏴아~ 하나부터 열까지 세면서 헹궈 볼까? 물을 잠그고 수건으로 닦으면 반짝반짝 깨끗한 손이야!', '손 씻기'),
      scene('pm-bag', 'kuni-bag-hang', '가방이랑 옷을 정리하자. 가방 속 물통이랑 수저통은 싱크대에 쏙! 알림장도 꺼내서 정리! 가방은 걸이에 척! 겉옷은 벗어서 옷걸이에 걸고, 벗은 옷은 빨래 바구니에 쏙! 영차영차, 정리 끝!', '가방·옷 정리하기'),
      scene('pm-snack', 'kuni-snack', '손을 씻었으니 간식 시간! 자리에 앉아서 먹자. 정해진 만큼만 바삭바삭. 목이 마르면 물이나 우유를 꿀꺽꿀꺽. 아, 맛있다! 다 먹은 그릇은 가져다 놓자.', '간식 먹기'),
      scene('pm-play', 'kuni-blocks', '블록 놀이 해 볼까? 하나 올리고, 또 하나 올리고, 차곡차곡 높이높이! 어라, 와르르 무너졌네? 안 다쳤으니 괜찮아. 히히, 다시 쌓아 보자! 5분만 더 놀고 정리하자!', '블록 놀이'),
      scene('pm-tidy', 'kuni-tidy-box', '다 놀았으면 장난감을 집에 보내 주자. 블록은 블록끼리, 인형은 인형끼리! 하나, 둘, 상자에 퐁당! 바닥에 작은 블록이 숨어 있나 살펴봐. 밟으면 아야 하니까. 뚜껑을 닫으면 방이 말끔해!', '장난감 정리하기'),
      scene('pm-dinner', 'kuni-ready-eat', '손을 씻고 식탁에 바르게 앉자. 잘 먹겠습니다! 밥도 반찬도 골고루! 밥을 오물오물 먹고, 초록 브로콜리도 한 입 냠! 입에 음식이 있을 때는 꼭꼭 씹어서 삼켜. 배가 통통해졌어. 잘 먹었습니다!', '저녁 먹기'),
      scene('pm-bath', 'kuni-foam', '목욕 시간이야! 물 뜨거운지 확인~! 욕실 바닥은 미끄러우니까 천천히 걸어. 거품으로 몸을 쓱쓱, 첨벙첨벙! 물로 쏴아 헹구고 수건으로 뽀송뽀송 닦아.', '목욕하기'),
      scene('pm-pajama', 'kuni-pajama-on', '뽀송뽀송해졌으니 잠옷을 입자. 바지에 다리를 하나씩 쏙쏙! 윗옷에 팔도 하나씩 쏙쏙! 단추도 하나씩 꼭꼭! 아, 보들보들 포근해.', '잠옷 입기'),
      scene('pm-brush', 'kuni-brush-1', '자기 전에 이를 닦자. 치약은 콩만큼 콕! 윗니 치카치카, 아랫니 치카치카. 안쪽 어금니랑 혀도 살살. 거품은 퉤 뱉고 물로 헹궈. 영차영차, 나도 할 수 있어!', '양치하기'),
      scene('pm-toilet', 'kuni-potty-sit', '자기 전에 화장실에 한 번 다녀올까? 바지랑 팬티를 내리고 앉아서 쉬~. 팬티랑 바지를 다시 잘 올려 입고, 뚜껑을 닫고 물을 쏴아! 비누로 손도 뽀득뽀득 씻고 깨끗이 헹구자.', '화장실 가기'),
      scene('pm-book', 'kuni-book', '오늘은 어떤 그림책을 볼까? 네가 골라 봐. 책장을 사르르 넘기면서 같이 읽자. 하암, 눈이 스르르 감겨.', '그림책 읽기'),
      scene('pm-sleep', 'kuni-sleep', '딸깍, 불을 끄자. 이불을 어깨까지 폭 덮어. 달님, 오늘도 고마워. 잘 자! 쿠니도 스르르, 쿨쿨.', '잠자기'),
    ]),
  }),
});

export const STORY_IDS = Object.freeze(Object.keys(STORIES));

/** 화면에 띄우거나 읽어 주는 안내 글 (녹음 id → 글) */
export const LINES = Object.freeze({
  'start-title': '나도 쿠니처럼 할래!',
  'pick-story': '나갈 준비를 해 볼까? 집에 돌아와서 할 일을 해 볼까? 하나를 골라 봐!',
  'title-am': '등원 전',
  'title-pm': '하원 후',
  'menu-am': '좋은 아침! 우리 뭐부터 해 볼까?',
  'menu-pm': '잘 다녀왔어? 우리 뭐부터 해 볼까?',
  'menu-story': '쿠니 이야기',
  'menu-order': '내 순서 만들기',
  'menu-game': '재미있는 놀이',
  'menu-check': '다 했나 볼까?',
  'order-show-am': '쿠니는 아침에 이 순서로 해. 일 번부터 같이 볼까?',
  'order-show-pm': '쿠니는 집에 오면 이 순서로 해. 일 번부터 같이 볼까?',
  'order-intro': '너는 뭐부터 하고 싶어? 먼저 할 카드부터 하나씩 톡 눌러 보자!',
  'order-done': '우와, 너의 순서가 완성됐어! 쿠니가 잘 기억해 둘게.',
  'check-intro': '오늘 뭘 했는지 어른이랑 같이 볼까? 한 일을 톡 눌러 보자!',
  'check-done-am': '와아! 나갈 준비를 다 했네! 정말 멋지다!',
  'check-done-pm': '와아! 저녁에 할 일을 다 했네! 오늘도 정말 애썼어!',
  'game-intro': '무슨 놀이를 해 볼까?',
  'game-quiz': '오엑스 퀴즈',
  'game-brush': '양치 놀이',
  'game-wash': '손 씻기 놀이',
  'game-slow': '천천히 해도 괜찮아. 쿠니가 기다릴게.',
  'quiz-intro': '쿠니랑 오엑스 퀴즈 해 볼까? 맞으면 동그라미, 아니면 가위표를 눌러 보자!',
  'quiz-right': '딩동댕! 맞았어!',
  'quiz-wrong': '괜찮아! 쿠니랑 같이 알아보자.',
  'quiz-end': '퀴즈 끝! 같이 풀어서 정말 재미있었어.',
  'time-warn': '이제 조금만 더 놀고 쉬자.',
  'lock': '오늘은 여기까지! 쿠니도 이제 쉴게.',
  'unlock': '좋아, 조금만 더 같이 놀자!',
});

export const PRAISE = Object.freeze(['praise-1', 'praise-2', 'praise-3', 'praise-4', 'praise-5']);

/** 이야기의 장면 하나 찾기 */
export function sceneOf(storyId, sceneId) {
  const found = STORIES[storyId]?.scenes.find((s) => s.id === sceneId);
  if (!found) throw new Error(`[story] 없는 장면입니다: ${storyId}/${sceneId}`);
  return found;
}

/** 동화책 쪽 목록: 표지 → 장면들 → 질문 */
export const bookPages = (storyId) => {
  const story = STORIES[storyId];
  return [story.cover, ...story.scenes, story.ask];
};

/** 4컷 만화 말풍선 대사 (컷 1~4: 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래). 녹음 id는 bubble-<장면>-<컷> */
export const BUBBLES = Object.freeze({
  'am-wake': Object.freeze(['아함~ 졸려~', '하아암~ 하품!', '쭈욱~ 기지개!', '잘 잤다! 개운해!']),
  'am-bed': Object.freeze(['이불이 꼬깃꼬깃!', '쓱쓱 펴자', '베개는 여기!', '영차, 정리 끝!']),
  'am-toilet': Object.freeze(['바지랑 팬티 내리고!', '앉아서 쉬~', '바지 올리고, 뚜껑 닫고 쏴아~', '손도 뽀득뽀득!']),
  'am-face': Object.freeze(['소매를 걷자', '물을 담아 찰박찰박!', '얼굴을 살살', '수건으로 톡톡!']),
  'am-dress': Object.freeze(['머리 먼저 쏙!', '팔도 쏙쏙!', '바지에 다리 쏙쏙', '양말까지 짜잔!']),
  'am-eat': Object.freeze(['잘 먹겠습니다!', '앉아서 냠냠!', '반찬도 한 입!', '잘 먹었습니다!']),
  'am-brush': Object.freeze(['치약은 콩만큼!', '윗니 아랫니 치카치카', '어금니도 쓱싹!', '퉤! 반짝반짝!']),
  'am-bag': Object.freeze(['물병을 쏙!', '손수건도 쏙!', '가방을 어깨에 척!', '신발 신어 볼까?']),
  'am-shoes': Object.freeze(['신발에 발 쏙!', '어? 발이 이상해!', '히히, 바꿔 신자!', '다녀오겠습니다!']),
  'pm-shoes': Object.freeze(['다녀왔습니다!', '신발을 벗고', '나란히 나란히', '가지런하다!']),
  'pm-handwash': Object.freeze(['비누 거품 보글보글!', '손가락 사이도 뽀득!', '물로 깨끗이 쏴아~', '수건으로 쓱쓱!']),
  'pm-bag': Object.freeze(['가방을 벗어서', '걸이에 척!', '벗은 옷은 바구니에 쏙!', '정리 끝!']),
  'pm-snack': Object.freeze(['와, 쿠키다!', '정한 만큼 바삭!', '우유 꿀꺽꿀꺽', '아, 맛있다!']),
  'pm-play': Object.freeze(['차곡차곡 쌓자', '높이높이!', '앗, 와르르!', '히히, 다시 쌓자!']),
  'pm-tidy': Object.freeze(['하나, 둘!', '상자에 퐁당!', '뚜껑 닫고', '말끔해졌다!']),
  'pm-dinner': Object.freeze(['잘 먹겠습니다!', '꼭꼭 오물오물', '브로콜리도 냠!', '배가 통통!']),
  'pm-bath': Object.freeze(['거품 목욕이다!', '첨벙첨벙!', '물로 쏴아~', '뽀송뽀송!']),
  'pm-pajama': Object.freeze(['잠옷 입을 시간!', '다리 하나 쏙', '팔 하나 쏙', '포근포근해!']),
  'pm-brush': Object.freeze(['치약은 콩만큼!', '윗니 아랫니 치카치카', '안쪽 어금니도 싹싹', '퉤! 반짝반짝!']),
  'pm-toilet': Object.freeze(['바지랑 팬티 내리고!', '앉아서 쉬~', '바지 올리고, 뚜껑 닫고 쏴아~', '손도 뽀득뽀득!']),
  'pm-book': Object.freeze(['어떤 책을 볼까?', '사르르 펼쳐서', '우와, 재밌다!', '하암, 졸려~']),
  'pm-sleep': Object.freeze(['불 끄자, 딸깍!', '이불 폭 덮고', '달님, 잘 자!', '쿨쿨~']),
});
export const bubbleId = (sceneId, n) => `bubble-${sceneId}-${n}`;

/** 보호자 팁: 4컷 만화 쪽에서 책갈피를 누르면 보인다 (녹음 없음) */
export const TIPS = Object.freeze({
  'am-wake': '일어나는 시간을 매일 비슷하게 맞추고, 커튼을 열어 햇빛을 함께 봐 주세요.',
  'am-bed': "처음엔 베개 놓기 하나만 맡겨도 좋아요. '스스로 했네!' 하고 말해 주세요.",
  'am-toilet': '쉬를 참지 않게 해 주세요. 닦을 때는 앞에서 뒤로 살살! 닦기와 손 헹굼은 어른이 확인해 주세요.',
  'am-face': '이마·볼·코·턱을 씻어요. 발판을 두면 혼자 하기 쉬워요.',
  'am-dress': '입을 옷은 전날 밤에 같이 꺼내 두세요.',
  'am-eat': '먹기 전에 손을 씻고, 장난감과 화면은 잠깐 치워 주세요. 처음 보는 반찬은 한 입만 맛봐도 충분해요.',
  'am-brush': '치약은 어른이 짜 주세요(만 3세 전에는 쌀알만큼, 3세부터는 콩알만큼). 이의 안쪽과 입천장까지 한 번 더 봐 주세요.',
  'am-bag': '아이가 직접 가방을 열어 다 있는지 확인하게 해 주세요.',
  'am-shoes': '신발 안쪽에 반쪽씩 그림 스티커를 붙이면 왼발·오른발을 맞추기 쉬워요.',
  'pm-shoes': '신발 앞쪽이 문을 향하게 놓으면 다음에 신기 편해요.',
  'pm-handwash': '비누로 30초 이상 씻어요. 손등·엄지·손톱 밑까지 씻었는지 봐 주세요.',
  'pm-bag': '알림장은 바로 확인해 주세요. 싱크대가 높으면 어른에게 건네게 해 주세요.',
  'pm-snack': '저녁밥에 지장이 없을 만큼만 덜어 주세요.',
  'pm-play': '타이머를 같이 맞추면 아이가 5분을 더 잘 알아요.',
  'pm-tidy': '상자에 장난감 그림을 붙이면 어디에 넣을지 쉽게 알아요.',
  'pm-dinner': '채소는 작게 잘라 주고, 어른이 맛있게 먹는 모습을 보여 주세요.',
  'pm-bath': '물은 37~38℃가 알맞아요. 바닥이 미끄러우니 아이를 혼자 두지 마세요.',
  'pm-pajama': '단추는 맨 아래 것부터 같이 잠그면 짝이 잘 맞아요.',
  'pm-brush': '자기 전 양치가 특히 중요해요. 아이가 닦은 뒤 어금니와 이 안쪽까지 한 번 더 닦아 주세요.',
  'pm-toilet': '닦을 때는 앞에서 뒤로 살살! 밤에 실수해도 괜찮다고 말해 주세요.',
  'pm-book': '자기 1시간 전에는 영상을 꺼 주세요. 책은 아이가 고르게 해 주세요.',
  'pm-sleep': '매일 같은 순서(목욕 → 잠옷 → 양치 → 화장실 → 책 → 불 끄기)로 하면 잠들기가 쉬워요.',
});

/** O·X 퀴즈 (게임하기). 녹음 id = 문제 id, 풀이는 <id>-why */
const quiz = (id, scene, answer, q, why) => Object.freeze({ id, scene, answer, q, why });
export const QUIZ = Object.freeze({
  am: Object.freeze([
    quiz('quiz-am-1', 'am-toilet', false, '비누 거품이 남은 손을 그냥 수건으로 닦아도 될까?', '거품은 물로 깨끗이 헹군 다음에 닦자.'),
    quiz('quiz-am-2', 'am-face', true, '세수하기 전에 손부터 씻으면 좋을까?', '깨끗한 손으로 씻어야 얼굴도 깨끗해져.'),
    quiz('quiz-am-3', 'am-eat', false, '밥을 먹으면서 여기저기 돌아다녀도 될까?', '밥은 앉아서 먹어야 목에 안 걸리고 안전해.'),
    quiz('quiz-am-4', 'am-brush', true, '이를 닦고 나서 치약 거품은 퉤 뱉어야 할까?', '치약 거품은 삼키지 말고 뱉은 다음 물로 헹구자.'),
    quiz('quiz-am-5', 'am-wake', true, '아침에 일어나서 기지개를 쭈욱 켜면 좋을까?', '기지개를 켜면 몸이 깨어나고 개운해져.'),
    quiz('quiz-am-6', 'am-bed', false, '일어나서 이불은 그대로 두고 나가도 될까?', '이불을 쓱쓱 펴고 베개도 제자리에 두자.'),
    quiz('quiz-am-7', 'am-toilet', false, '쉬가 마려운데 꾹 참고 계속 놀아도 될까?', '쉬가 마려우면 참지 말고 바로 화장실에 가자.'),
    quiz('quiz-am-8', 'am-dress', true, '옷을 입을 때 머리 먼저 쏙 넣으면 될까?', '머리 먼저 쏙, 그다음 두 팔도 쏙쏙!'),
    quiz('quiz-am-9', 'am-bag', true, '유치원 준비물을 가방에 챙겨야 할까?', '준비물을 챙겨 가면 유치원에서 편해.'),
    quiz('quiz-am-10', 'am-shoes', false, '신발을 왼발 오른발 바꿔 신어도 괜찮을까?', '발이 아프고 넘어지기 쉬워. 다시 바꿔 신자.'),
    quiz('quiz-am-11', 'am-face', false, '세수할 때 물을 틀어 둔 채로 놀아도 될까?', '물은 꼭 잠그고 아껴 쓰자.'),
    quiz('quiz-am-12', 'am-eat', false, '밥 먹을 때 장난감이랑 화면을 보면서 먹어도 될까?', '장난감과 화면은 잠깐 쉬고 밥을 먹자.'),
    quiz('quiz-am-13', 'am-eat', true, '처음 보는 반찬도 한 입 맛봐 볼까?', '한 입만 맛봐도 정말 멋져!'),
    quiz('quiz-am-14', 'am-brush', true, '치약은 콩만큼 짜면 될까?', '치약은 콩만큼 콕! 그거면 충분해.'),
    quiz('quiz-am-15', 'am-brush', true, '어금니랑 혀도 살살 닦아야 할까?', '안쪽 어금니랑 혀까지 닦아야 입이 깨끗해.'),
    quiz('quiz-am-16', 'am-toilet', true, '물을 내리기 전에 변기 뚜껑을 닫을까?', '뚜껑을 닫고 물을 내리면 깨끗해.'),
    quiz('quiz-am-17', 'am-toilet', true, '닦을 때는 앞에서 뒤로 살살 닦을까?', '앞에서 뒤로 닦아야 깨끗하고 안 아파.'),
    quiz('quiz-am-18', 'am-dress', true, '양말은 쭈욱 올려 신을까?', '양말을 쭈욱 올려 신으면 발이 편해.'),
    quiz('quiz-am-19', 'am-bag', false, '가방은 한쪽 어깨로만 메도 될까?', '가방은 양쪽 어깨에 척 메야 몸이 편해.'),
    quiz('quiz-am-20', 'am-shoes', true, '집을 나설 때 "다녀오겠습니다" 하고 인사할까?', '인사하면 가족이 기분 좋게 배웅해 줘.'),
  ]),
  pm: Object.freeze([
    quiz('quiz-pm-1', 'pm-handwash', true, '손을 씻을 때 손가락 사이도 닦아야 할까?', '손가락 사이에도 세균이 숨어 있어. 사이사이 뽀득뽀득!'),
    quiz('quiz-pm-2', 'pm-shoes', false, '집에 오면 신발을 아무 데나 벗어 두어도 될까?', '신발은 나란히 놓아야 걸려 넘어지지 않아.'),
    quiz('quiz-pm-3', 'pm-tidy', true, '다 놀고 나면 장난감을 상자에 넣는 게 좋을까?', '바닥이 깨끗해야 밟거나 넘어지지 않아.'),
    quiz('quiz-pm-4', 'pm-snack', false, '저녁밥 먹기 바로 전에 과자를 배부르게 먹어도 될까?', '과자로 배가 차면 맛있는 저녁밥을 못 먹어.'),
    quiz('quiz-pm-5', 'pm-bag', true, '집에 오면 가방을 걸이에 걸어 두면 좋을까?', '제자리에 걸어 두면 내일 찾기 쉬워.'),
    quiz('quiz-pm-6', 'pm-play', false, '블록이 와르르 무너지면 화내고 던져도 될까?', '괜찮아! 다시 차곡차곡 쌓아 보자.'),
    quiz('quiz-pm-7', 'pm-dinner', true, '브로콜리 같은 채소도 골고루 먹으면 좋을까?', '채소를 먹으면 몸이 튼튼해져.'),
    quiz('quiz-pm-8', 'pm-bath', false, '욕실 바닥에서 뛰어다녀도 될까?', '욕실 바닥은 미끄러우니까 천천히 걷자.'),
    quiz('quiz-pm-9', 'pm-brush', false, '자기 전에는 이를 안 닦아도 될까?', '자는 동안 이가 아프지 않게 꼭 닦자.'),
    quiz('quiz-pm-10', 'pm-sleep', true, '잘 때 불을 끄고 이불을 덮으면 좋을까?', '깜깜하고 포근해야 푹 잘 자.'),
    quiz('quiz-pm-11', 'pm-shoes', true, '신발 앞쪽이 문을 보게 놓으면 다음에 신기 편할까?', '신발 코가 문 쪽을 보면 쏙 신기 쉬워.'),
    quiz('quiz-pm-12', 'pm-handwash', true, '손을 씻을 때 노래를 두 번 부를 동안 문지를까?', '노래 두 번이면 세균이 싹 사라져.'),
    quiz('quiz-pm-13', 'pm-handwash', true, '엄지랑 손톱 밑도 씻어야 할까?', '엄지는 빙글빙글, 손톱 밑은 콕콕!'),
    quiz('quiz-pm-14', 'pm-bag', true, '가방 속 물통이랑 수저통은 꺼내서 싱크대에 놓을까?', '꺼내 두면 깨끗하게 씻어서 내일 또 써.'),
    quiz('quiz-pm-15', 'pm-snack', false, '간식은 돌아다니면서 먹어도 될까?', '간식도 자리에 앉아서 먹자.'),
    quiz('quiz-pm-16', 'pm-tidy', false, '바닥에 작은 블록이 있어도 그냥 두어도 될까?', '밟으면 아야 해. 상자에 퐁당 넣자.'),
    quiz('quiz-pm-17', 'pm-dinner', true, '밥 먹기 전에 "잘 먹겠습니다" 하고 인사할까?', '인사하고 먹으면 밥이 더 맛있어.'),
    quiz('quiz-pm-18', 'pm-bath', true, '목욕하기 전에 물이 뜨거운지 먼저 확인할까?', '어른이랑 같이 물 온도를 확인하자.'),
    quiz('quiz-pm-19', 'pm-pajama', true, '잠옷 단추는 하나씩 꼭꼭 잠글까?', '아래 단추부터 하나씩 꼭꼭 잠그자.'),
    quiz('quiz-pm-20', 'pm-book', false, '잠자기 전에 영상을 계속 봐도 될까?', '자기 전에는 화면을 끄고 그림책을 보자.'),
  ]),
});
