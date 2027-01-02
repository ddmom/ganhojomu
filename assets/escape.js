'use strict';
/* 방탈출 「야간 근무」. 사건 내용은 CASES, 긴급 호출은 CALLS만 고치면 됩니다.
   need 필요한 물건 / decoy 헷갈리게 섞는 물건 [물건, 까닭] / code 문 비밀번호 */
const E = (() => {
  const a = 'stroke="var(--i)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const r = (x, y, w, h, f = 'a', q = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="var(--g${f})" ${a}/>`;
  const c = (x, y, q, f = 'a') => `<circle cx="${x}" cy="${y}" r="${q}" fill="var(--g${f})" ${a}/>`;
  const p = (d, f = 'a') => `<path d="${d}" fill="var(--g${f})" ${a}/>`;
  const l = (d, w = 3, s = 'i') => `<path d="${d}" fill="none" stroke="var(--${s})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const t = (x, y, s, z = 18) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="var(--i)">${s}</text>`;
  /* 물건: [이름, 그림]. 그림이 글자면 도구 사용설명의 그림을 씁니다. */
  const IT = {
    suc: ['흡인기', 'suc'], spo2: ['산소포화도 측정기', 'spo2'], glove: ['멸균장갑', 'glove'], glu: ['혈당측정기', 'glu'], sharp: ['손상성 폐기물통', 'waste'], wc: ['휠체어', 'wc'], pack: ['멸균 드레싱 세트', 'pack'], forc: ['이동겸자', 'forc'],
    hand: ['손소독제', 'hand'], aed: ['자동심장충격기', 'aed'], ext: ['소화기', 'ext'], hot: ['더운물 주머니', 'hot'], ice: ['얼음주머니', 'ice'], crutch: ['목발', 'crutch'], cane: ['지팡이', 'cane'], bp: ['성인용 혈압계', 'bp'], steth: ['청진기', 'steth'], urine: ['소변주머니', 'urine'], temp: ['고막 체온계', 'temp'],
    cath: ['멸균 흡인 카테터', () => l('M50 60Q60 160 160 150T270 60', 9) + l('M50 60Q60 160 160 150T270 60', 4, 'gw') + r(38, 34, 26, 34, 'g')],
    saline: ['생리식염수', () => r(112, 50, 96, 130, 'e', 14) + r(134, 22, 52, 28, 'b') + r(124, 84, 72, 52, 'w', 4) + t(160, 116, '식염수', 19)],
    strip: ['혈당 검사지', () => r(70, 50, 92, 120, 'k', 14) + r(64, 34, 104, 24, 'd') + [0, 1, 2].map(i => r(196 + i * 26, 70 - i * 12, 18, 90, 'w', 2) + r(196 + i * 26, 146 - i * 12, 18, 14, 'y', 2)).join('')],
    lancet: ['새 채혈침', () => [80, 150, 220].map((x, i) => r(x, 60, 36, 74, ['b', 'g', 'y'][i], 8) + l(`M${x + 18} 134v28`, 5)).join('')],
    alc: ['알코올 솜', () => r(78, 46, 164, 116, 'w', 6) + p('M78 46l82 58l82 -58', 'b') + t(160, 146, '알코올', 24)],
    shoe: ['미끄럼 방지 신발', () => p('M54 90h64l74 34q50 6 54 38H54z', 'b') + r(48, 160, 206, 16, 'k') + l('M120 106l16 -14M142 116l16 -14M164 126l16 -14', 5, 'gw')],
    blanket: ['담요', () => r(66, 52, 188, 116, 'y', 18) + l('M66 92h188M66 130h188', 4, 'go') + p('M190 168q34 -30 64 0z', 'o')],
    belt: ['이동 벨트', () => `<ellipse cx="160" cy="106" rx="104" ry="52" fill="none" stroke="var(--i)" stroke-width="28"/><ellipse cx="160" cy="106" rx="104" ry="52" fill="none" stroke="var(--gg)" stroke-width="21"/>` + r(134, 138, 52, 38, 'd') + l('M66 96v24M254 96v24', 6)],
    bag: ['일반의료폐기물 봉투', () => p('M96 62q-20 120 4 120h120q24 0 4 -120q-64 -20 -128 0z', 'e') + p('M104 58q56 -44 112 0', 'a') + t(160, 134, '일반의료', 24)],
    gown: ['가운', () => p('M112 34L52 78l22 34l32 -18v88h108V94l32 18l22 -34l-60 -44q-48 26 -96 0z', 'b') + l('M160 52v130M106 124h108')],
    n95: ['N95 마스크', () => l('M76 82Q160 -6 244 82M76 118Q160 206 244 118', 4) + p('M72 100Q100 40 160 44Q220 40 248 100Q220 164 160 160Q100 164 72 100z', 'w') + t(160, 112, 'N95', 26)],
    goggle: ['고글', () => l('M46 98H18M274 98h28', 8) + r(44, 62, 232, 78, 'b', 34) + r(62, 76, 88, 50, 'e', 20) + r(170, 76, 88, 50, 'e', 20)],
    exam: ['일회용 장갑', () => r(58, 84, 204, 92, 'b', 8) + r(116, 78, 88, 18, 'k', 9) + p('M136 84l-10 -44q14 -14 20 6l4 14V26q12 -8 16 4v26l10 -24q14 -2 12 12l-14 44z', 'g')],
    redbox: ['격리의료폐기물통', () => r(84, 58, 152, 124, 'r', 8) + r(76, 38, 168, 24, 'd') + r(110, 92, 100, 48, 'w', 4) + t(160, 124, '격리', 28)],
    light: ['광선치료기', () => r(60, 26, 200, 40, 'a') + r(74, 62, 172, 14, 'b', 3) + p('M84 78L52 172H268L236 78z', 'b') + l('M160 26V8', 8)],
    eye: ['불투명 신생아 안대', () => l('M20 100h280', 14) + l('M20 100h280', 8, 'gy') + r(62, 62, 86, 72, 'k', 34) + r(172, 62, 86, 72, 'k', 34)],
    diaper: ['작은 기저귀', () => p('M54 48h212v34q-52 14 -60 92h-92q-8 -78 -60 -92z', 'w') + r(54, 50, 30, 18, 'y', 3) + r(236, 50, 30, 18, 'y', 3) + l('M124 84q36 26 72 0', 3, 'gl')],
    etherm: ['겨드랑이 전자 체온계', () => `<g transform="rotate(-24 160 100)">${r(110, 76, 158, 48, 'a', 20)}${p('M112 86L46 96v8l66 10z', 'd')}${r(156, 86, 66, 28, 'k', 4)}</g>`],
    towel: ['마른 수건', () => r(74, 40, 172, 130, 'w', 10) + r(74, 122, 172, 16, 'b', 0) + l('M94 60h132M94 80h132', 3, 'gl')],
    scissor: ['옷 자르는 가위', () => l('M128 128L214 28M192 128L106 28', 11) + l('M128 128L214 28M192 128L106 28', 5, 'gd') + `<circle cx="114" cy="152" r="22" fill="none" stroke="var(--gr)" stroke-width="12"/><circle cx="206" cy="152" r="22" fill="none" stroke="var(--gr)" stroke-width="12"/>`],
    bell: ['호출벨', () => l('M160 30Q90 0 40 40', 6) + r(126, 30, 68, 144, 'a', 24) + c(160, 84, 22, 'r') + r(144, 126, 32, 22, 'e')],
    lamp: ['발밑 간접조명', () => p('M96 122L30 178H290L224 122z', 'y') + r(92, 62, 136, 62, 'a', 14) + r(108, 78, 104, 34, 'y')],
    rail: ['침대 난간', () => l('M54 176V52H266V176M54 116H266M96 52v124M138 52v124M182 52v124M224 52v124', 9) + l('M54 176V52H266V176M54 116H266M96 52v124M138 52v124M182 52v124M224 52v124', 4, 'gd')],
    wet: ['젖은 수건', () => r(74, 30, 172, 116, 'b', 10) + l('M94 54h132M94 78h132', 3) + [100, 160, 220].map(x => p(`M${x} 152q-12 20 0 28q12 -8 0 -28z`, 'b')).join('')],
    flash: ['손전등', () => p('M196 74L296 34v132L196 126z', 'y') + r(60, 80, 104, 40, 'k', 8) + p('M160 74h40v52h-40z', 'd') + r(96, 72, 26, 12, 'r', 4)]
  };
  const pic = k => typeof IT[k][1] === 'string' ? fig(TBY[IT[k][1]], -1) : `<svg class="fig" viewBox="0 0 320 200" aria-hidden="true">${IT[k][1]()}</svg>`;
  const WARD = { resp: '호흡기내과 병동', endo: '내분비내과 병동', ortho: '정형외과 병동', surg: '외과 병동', iso: '격리병동', nb: '신생아실', er: '응급실', old: '노인병동', csr: '중앙공급실', uro: '비뇨의학과 병동' };
  const CASES = [
    { id: 'c1', w: 'resp', who: 'bed', title: '그렁그렁 소리의 방', tool: 'suc', say: '드르렁… 그르렁… (말을 못 하고 가슴에서 가래 끓는 소리가 나요)', chart: '폐렴, 74세. 가래를 스스로 못 뱉음. 산소포화도 91%.', opts: ['resp', 'ortho', 'nb', 'uro'], why: '가래와 산소가 문제니 숨을 돌보는 호흡기내과 병동이에요.',
      go: '간호사가 흡인하러 뛰어옵니다. 도착하기 전에 물품을 모두 챙기세요!', need: ['suc', 'cath', 'glove', 'saline', 'spo2'], decoy: [['hot', '따뜻하게 하는 도구예요. 가래는 빼내야 해요.'], ['crutch', '지금은 걷는 것보다 숨이 먼저예요.'], ['glu', '혈당이 아니라 가래가 문제예요.'], ['strip', '혈당을 잴 때 써요.']],
      steps: ['반좌위로 앉히기', '흡인기 켜고 압력 맞추기', '카테터 멸균 포장 열기', '식염수로 시험하기', '간호사가 흡인하는 동안 산소포화도 보기'],
      sos: ['흡인하던 중 환자 얼굴이 파래졌어요!', [['바로 멈추도록 알리고 산소포화도를 말한다', 1, '산소가 모자란다는 신호예요. 멈추고 쉬게 해야 해요.'], ['가래가 남았으니 끝까지 계속하자고 한다', 0, '흡인은 산소도 함께 빼앗아요. 계속하면 위험해요.'], ['압력을 더 높이자고 한다', 0, '압력이 높으면 점막이 다치고 더 나빠져요.']]],
      lock: ['성인 흡인 압력은 이 숫자(mmHg)를 넘기지 않는다', '150'], memo: '흡인기 압력, 성인은 100에서 시작해 150을 넘기지 말 것!' },
    { id: 'c2', w: 'endo', who: 'bed', title: '손이 떨리는 방', tool: 'glu', say: '아이고, 식은땀이 줄줄 나고 손이 덜덜 떨려요. 배도 고프고…', chart: '당뇨병, 61세. 인슐린을 맞고 저녁을 거름. 의식은 또렷함.', opts: ['endo', 'surg', 'iso', 'nb'], why: '당뇨병은 내분비내과에서 돌봐요. 저혈당이 의심돼요.',
      go: '저혈당 같아요. 혈당을 잴 물품을 찾으세요!', need: ['glu', 'strip', 'lancet', 'alc', 'sharp'], decoy: [['pack', '상처를 소독할 때 쓰는 세트예요.'], ['wc', '어지러운 환자를 지금 옮기면 위험해요.'], ['ice', '땀은 더워서가 아니라 저혈당 때문일 수 있어요.'], ['urine', '소변을 모으는 도구예요.']],
      steps: ['알코올 솜으로 닦고 말리기', '검사지를 기계에 끼우기', '손가락 옆면 찌르기', '검사지 끝에 피 대기', '채혈침을 손상성 폐기물통에 버리기'],
      sos: ['혈당이 58이 나왔어요. 환자는 말도 잘하고 삼킬 수 있어요.', [['바로 간호사에게 알리고, 지시대로 주스처럼 단것을 드린다', 1, '70 미만이면 저혈당이에요. 의식이 있으면 빨리 흡수되는 당을 드리고 15분 뒤 다시 재요.'], ['자고 나면 오르니 주무시게 한다', 0, '의식을 잃을 수 있어요. 재우면 안 돼요.'], ['기름진 초콜릿을 드리고 다른 방에 간다', 0, '지방이 많으면 천천히 흡수돼요. 곁을 비워도 안 돼요.']]],
      lock: ['혈당이 이 숫자(mg/dL)보다 낮으면 저혈당', '70'], memo: '떨림+식은땀 = 혈당부터! 70 아래면 바로 부르세요.' },
    { id: 'c3', w: 'ortho', who: 'bed', title: '걷고 싶은 방', tool: 'wc', say: '검사실 오라는데 다리에 힘이 안 들어가요. 부축해 주실 거죠?', chart: '왼쪽 다리 골절 수술 뒤 3일, 58세. 오른쪽은 건강함.', opts: ['ortho', 'endo', 'nb', 'resp'], why: '뼈와 관절 수술 환자는 정형외과 병동이에요.',
      go: '검사실까지 안전하게 모셔야 해요. 옮길 물품을 찾으세요!', need: ['wc', 'shoe', 'belt', 'blanket'], decoy: [['suc', '가래를 빼는 기계예요.'], ['forc', '멸균 물품을 집는 집게예요.'], ['aed', '심장이 멈췄을 때 써요.'], ['eye', '신생아에게 쓰는 안대예요.']],
      steps: ['오른쪽(건강한 쪽)에 휠체어 놓기', '바퀴를 모두 잠그기', '발판 접기', '벨트를 잡고 일으켜 돌려 앉히기', '발판 내리고 발 올리기', '잠금 풀고 출발하기'],
      sos: ['일어서던 환자가 “어, 핑 돌아요” 하며 휘청해요!', [['침대에 다시 앉히고 혈압을 재며 간호사에게 알린다', 1, '오래 누웠다 일어나면 혈압이 뚝 떨어질 수 있어요. 앉히는 것이 먼저예요.'], ['거의 다 왔으니 빨리 휠체어까지 걷게 한다', 0, '그대로 쓰러질 수 있어요.'], ['혼자 서 있게 하고 물을 가지러 간다', 0, '넘어지기 가장 쉬운 순간이에요.']]],
      lock: ['휠체어는 침대와 이만큼(도) 비스듬히 놓는다', '45'], memo: '휠체어 각도 45도. 직각의 절반이라고 외우세요.' },
    { id: 'c4', w: 'surg', who: 'bed', title: '하얀 붕대의 방', tool: 'pack', say: '수술한 배 쪽 거즈가 축축해요. 갈아 주실 때가 됐나 봐요.', chart: '맹장 수술 뒤 2일, 33세. 의사가 상처 소독 예정.', opts: ['surg', 'endo', 'resp', 'csr'], why: '배 수술을 받은 환자는 외과 병동이에요.',
      go: '의사가 5분 뒤 소독하러 와요. 무균으로 준비하세요!', need: ['hand', 'pack', 'forc', 'glove', 'bag'], decoy: [['hot', '새 상처에 열을 대면 피가 더 날 수 있어요.'], ['cane', '걷는 데 쓰는 도구예요.'], ['temp', '열을 재는 도구예요. 지금은 소독 준비예요.'], ['diaper', '신생아실 물건이 왜 여기 있죠?']],
      steps: ['손위생 하기', '세트의 날짜와 표시 테이프 확인하기', '먼 쪽 자락부터 펴기', '양옆, 그다음 가까운 자락 펴기', '이동겸자로 솜을 옮겨 놓기', '쓴 거즈는 일반의료폐기물 봉투에 버리기'],
      sos: ['새로 꺼낸 세트의 포장이 물에 젖어 있어요!', [['쓰지 않고 마른 새 세트로 바꾼다', 1, '젖은 포장으로는 균이 스며들어요. 멸균이 아니라고 봐요.'], ['수건으로 닦고 쓴다', 0, '겉을 닦아도 속은 이미 오염됐어요.'], ['젖은 쪽만 피해서 쓴다', 0, '한 곳이 젖으면 세트 전체를 쓰지 않아요.']]],
      lock: ['멸균 면 가장자리에서 몇 cm까지 오염으로 볼까? (점은 빼고 두 자리)', '25'], memo: '가장자리 2.5cm는 만졌다고 생각해요. 문 숫자는 점 빼고!' },
    { id: 'c5', w: 'iso', who: 'iso', title: '유리문 너머의 방', tool: 'ppe', say: '콜록콜록! 저 때문에 다들 옮으면 어떡해요…', chart: '호흡기 감염병 의심, 45세. 격리 지시. 들어가 체온을 재야 함.', opts: ['iso', 'ortho', 'surg', 'uro'], why: '옮을 수 있는 병은 격리병동에서 따로 돌봐요.',
      go: '그냥 들어가면 안 돼요! 나를 지킬 물품을 모두 찾으세요.', need: ['hand', 'gown', 'n95', 'goggle', 'exam', 'redbox'], decoy: [['ice', '보호구가 아니에요.'], ['crutch', '걷는 데 쓰는 도구예요.'], ['strip', '혈당 검사지예요.'], ['belt', '환자를 옮길 때 써요.']],
      steps: ['손위생', '가운', 'N95 마스크', '고글', '장갑'],
      sos: ['일을 마치고 나왔어요. 무엇부터 벗을까요?', [['장갑부터 벗는다', 1, '가장 더러운 장갑이 먼저, 마스크가 맨 나중이에요.'], ['답답하니 마스크부터 벗는다', 0, '마스크는 숨길을 지켜요. 가장 나중에 벗어요.'], ['장갑 낀 손으로 고글을 만져 벗는다', 0, '장갑에 묻은 균이 얼굴로 와요.']]],
      lock: ['물과 비누로 손은 이만큼(초) 이상 씻는다', '30'], memo: '생일 축하 노래 두 번 = 30초. 음치도 괜찮아요.' },
    { id: 'c6', w: 'nb', who: 'baby', title: '파란빛의 방', tool: null, say: '으앙! (얼굴과 가슴이 노래요)', chart: '태어난 지 3일. 황달로 광선요법 처방. 다른 증상 없음.', opts: ['nb', 'endo', 'er', 'csr'], why: '갓 태어난 아기는 신생아실에서 돌봐요.',
      go: '아기에게 파란빛을 쬐어야 해요. 준비물을 찾으세요!', need: ['light', 'eye', 'diaper', 'etherm'], decoy: [['bp', '어른용 커프라 아기 팔에 맞지 않아요.'], ['ice', '아기는 체온을 쉽게 잃어요.'], ['cane', '걸으려면 아직 멀었어요.'], ['lancet', '지금은 빛을 쬐는 준비예요.']],
      steps: ['옷을 벗기고 기저귀는 작게 채우기', '불투명 안대로 눈 가리기', '광선치료기 켜기', '자세를 바꿔 고루 쬐기', '체온을 자주 재기'],
      sos: ['3시간이 지나 수유할 시간이에요.', [['빛을 끄고 안대를 벗긴 뒤 먹인다', 1, '수유할 때는 광선을 멈추고 눈을 맞추며 먹여요.'], ['빛을 켠 채로 먹인다', 0, '수유할 때는 광선요법을 중단해요.'], ['치료가 끝날 때까지 굶긴다', 0, '수분이 모자라면 황달이 더 안 빠져요.']]],
      lock: ['태어난 지 몇 시간 안에 생긴 황달이면 바로 보고할까?', '24'], memo: '하루 안에 노래지면 즉시 보고! 24시간을 기억해요.' },
    { id: 'c7', w: 'old', who: 'bed', title: '달밤에 체조하는 방', tool: 'bed', say: '화장실 가야 하는데 깜깜해서 신발이 안 보여. 그냥 뛰어내릴까?', chart: '82세. 밤마다 혼자 일어남. 지난주에 미끄러질 뻔함.', opts: ['old', 'nb', 'csr', 'iso'], why: '넘어지기 쉬운 어르신이 계신 노인병동이에요.',
      go: '넘어지기 전에 방을 안전하게 바꾸세요!', need: ['rail', 'bell', 'lamp', 'shoe'], decoy: [['suc', '가래는 없어요.'], ['pack', '상처를 소독할 때 써요.'], ['eye', '더 안 보이게 하면 안 되죠!'], ['forc', '멸균 물품을 집는 집게예요.']],
      steps: ['환자에게 말하고 침대 바퀴 잠그기', '침대를 무릎 높이로 낮추기', '난간 올리기', '호출벨을 손에 쥐여 보고 놓기', '간접조명 켜고 나가기'],
      sos: ['바닥에 물이 쏟아져 있어요. 청소하시는 분은 멀리 계세요.', [['내가 바로 닦고 마를 때까지 지킨다', 1, '물기는 보는 사람이 바로 닦아요.'], ['마를 때까지 그냥 둔다', 0, '그 사이 누군가 미끄러져요.'], ['불을 꺼서 못 나오시게 한다', 0, '깜깜하면 더 위험해요.']]],
      lock: ['누워 지내는 환자의 자세는 2시간마다. 하루 24시간이면 모두 몇 번?', '12'], memo: '욕창 예방은 2시간마다 돌려 눕히기. 24 ÷ 2 = ?' },
    { id: 'c8', w: 'er', who: 'floor', title: '멈춘 심장의 방', tool: 'aed', say: '(대기실 바닥에 쓰러져 불러도 대답이 없어요)', chart: '50대. 반응 없음, 숨 쉬지 않음. 비를 맞아 옷과 가슴이 젖음.', opts: ['er', 'endo', 'ortho', 'old'], why: '숨과 심장이 멈춘 환자는 1초가 급해요. 응급실로 알려요.',
      go: '동료가 가슴압박을 시작했어요. 그 사이 필요한 것을 찾으세요!', need: ['aed', 'towel', 'scissor'], decoy: [['urine', '지금은 심장이 먼저예요.'], ['crutch', '일어설 수 없는 환자예요.'], ['hot', '데우는 것보다 심장이 먼저예요.'], ['strip', '혈당보다 가슴압박과 충격이 먼저예요.'], ['blanket', '패드를 붙여야 하니 가슴을 열어야 해요.']],
      steps: ['자동심장충격기 전원 켜기', '겉옷을 열고 가슴의 물기 닦기', '패드 두 장 붙이기', '모두 떨어져 분석하기', '충격 버튼 누르기', '바로 가슴압박 다시 하기'],
      sos: ['분석 중인데 가족이 울면서 환자 손을 잡았어요!', [['“떨어지세요!” 하고 손을 떼게 한 뒤 다시 분석한다', 1, '몸이 닿으면 분석이 틀리고 감전될 수 있어요.'], ['안쓰러우니 그대로 둔다', 0, '가족까지 다칠 수 있어요.'], ['그 상태로 충격 버튼을 누른다', 0, '가족이 감전돼요.']]],
      lock: ['가슴압박은 1분에 100번에서 최대 몇 번?', '120'], memo: '강하고 빠르게! 1분에 100~120번, 깊이는 약 5cm.' },
    { id: 'c9', w: null, who: 'fire', title: '마지막 방: 연기 속으로', tool: 'ext', say: '불이야! 3층 탕비실에서 연기가 나요!', chart: '새벽 5시. 3층에 환자 12명. 엘리베이터 앞에 사람들이 몰림.', ask: '가장 먼저 무엇을 할까요?', copts: [['큰 소리로 알리고 119에 신고한다', 1], ['엘리베이터로 환자를 내려보낸다', 0], ['내 가방부터 챙긴다', 0], ['창문을 모두 열어 둔다', 0]], why: '알리고 신고하는 것이 먼저예요. 엘리베이터는 연기가 차고 멈출 수 있어요.',
      go: '불길은 아직 작아요. 대피에 쓸 물건을 찾으세요!', need: ['ext', 'wet', 'flash'], decoy: [['hot', '불난 데 더운물이라니요!'], ['bp', '지금은 재고 있을 때가 아니에요.'], ['towel', '마른 수건은 연기를 잘 못 막아요. 젖은 것을 찾아요.'], ['saline', '이 양으로는 불을 끌 수 없어요.'], ['cane', '지금 찾는 것은 불과 연기를 막을 물건이에요.']],
      steps: ['내원객', '거동할 수 있는 환자', '경증 환자', '중증 환자', '직원'], sq: '대피시킬 순서대로 누르세요',
      sos: ['비상구 문 손잡이에 손등을 댔더니 뜨거워요!', [['문을 열지 않고 다른 길로 간다', 1, '문 너머에 불이 있다는 뜻이에요.'], ['옷으로 손을 감싸고 연다', 0, '여는 순간 불길이 들이쳐요.'], ['발로 차서 연다', 0, '불에 공기를 넣어 주는 셈이에요.']]],
      lock: ['불이 났을 때 전화하는 번호', '119'], memo: '이건 메모 없어도 알죠? 1, 1, 9.' }
  ];
  /* 긴급 호출: [환자의 말, 병동, 도구, 병동 보기에서 뺄 곳] */
  const CALLS = [['가래가 끓는데 뱉을 힘이 없어요', 'resp', 'suc', 'er old'], ['숨이 차요. 의사 선생님이 산소를 쓰라고 하셨대요', 'resp', 'o2', 'er old'], ['당뇨가 있는데 손이 떨리고 식은땀이 나요', 'endo', 'glu', 'er old'], ['무릎 수술을 했는데 화장실까지 옮겨 앉아야 해요', 'ortho', 'wc', 'surg old'], ['발목이 부러져 한 발로 걸어야 한대요', 'ortho', 'crutch', 'surg er'],
    ['발목을 삐어 퉁퉁 부었어요', 'ortho', 'ice', 'er surg'], ['맹장 수술 자리를 소독할 시간이에요', 'surg', 'pack', 'er csr ortho'], ['쓴 기구를 씻어 왔는데 멸균해야 해요', 'csr', 'auto', 'surg'], ['수술 기구를 다시 쓰려면 균을 모두 없애야 해요', 'csr', 'auto', 'surg'], ['호흡기 감염병으로 혼자 있는데 누가 들어와 주세요', 'iso', 'ppe', 'resp er'], ['격리실에서 막 나왔어요. 이 옷을 어떻게 하죠?', 'iso', 'ppo', 'resp'],
    ['현관에서 쓰러졌고 숨을 안 쉬어요', 'er', 'aed', 'resp'], ['밤에 자꾸 침대에서 떨어지려고 하세요, 87세예요', 'old', 'bed', 'er ortho'], ['한쪽 다리가 조금 약해서 균형 잡을 것이 필요해요, 81세예요', 'old', 'cane', 'ortho'], ['전립선 수술 뒤 소변줄을 하고 있는데 주머니가 찼어요', 'uro', 'urine', 'surg'], ['요로 결석으로 입원했는데 소변 양을 재야 한대요', 'uro', 'urine', 'surg']];

  /* ---------- 힌트 수첩 ----------
     see 환자에게서 볼 것 / ward 병동 고르는 법 / order 순서 외우는 법 / sos 돌발 때 생각할 것 */
  const USE = { suc: '가래를 빨아들이는 기계', cath: '가래가 지나가는 가는 관. 한 번 쓰고 버려요', glove: '카테터나 멸균 물품을 만질 때 껴요', saline: '관을 시험하고 헹구는 물', spo2: '숨이 괜찮은지 숫자로 보여 줘요', glu: '피 한 방울로 혈당을 재요', strip: '혈당측정기에 끼우는 종이', lancet: '손끝을 살짝 찌르는 침', alc: '찌르기 전에 손끝을 닦아요', sharp: '바늘처럼 찌르는 것을 버려요',
    wc: '걷기 어려운 환자를 앉혀 옮겨요', shoe: '바닥에서 미끄러지지 않게 해요', belt: '환자 허리에 매고 잡아 줘요', blanket: '옮기는 동안 따뜻하게 덮어요', hand: '무엇이든 시작하기 전에 손부터', pack: '소독에 쓸 물품이 멸균되어 들어 있어요', forc: '멸균 솜을 손 대신 집어요', bag: '피 묻은 거즈를 버려요', gown: '옷에 묻지 않게 막아요', n95: '공기 속 균을 걸러요', goggle: '눈으로 튀는 것을 막아요', exam: '손에 묻지 않게 막아요', redbox: '격리 환자에게 쓴 것을 버려요',
    light: '파란빛으로 황달을 낮춰요', eye: '강한 빛에서 아기 눈을 지켜요', diaper: '살이 넓게 빛을 받도록 작은 것을 채워요', etherm: '빛을 쬐는 동안 체온을 살펴요', rail: '침대에서 떨어지지 않게 막아요', bell: '혼자 일어나지 않고 부르게 해요', lamp: '밤에도 발밑이 보이게 해요', aed: '멈춘 심장에 전기 충격을 줘요', towel: '젖은 가슴을 닦아야 패드가 붙어요', scissor: '겉옷을 빨리 열어요', ext: '작은 불을 바로 꺼요', wet: '연기를 막으려고 코와 입을 가려요', flash: '깜깜한 연기 속에서 길을 비춰요' };
  const BOOK = {
    c1: { see: '가슴에서 그렁그렁 소리, 낮은 산소포화도', ward: '숨과 가래 문제는 호흡기내과', order: '앉히고, 켜고, 열고, 시험하고, 지켜본다', sos: '흡인은 가래와 함께 산소도 빼앗아요. 얼굴이 파래지면 무조건 멈추기!' },
    c2: { see: '식은땀, 손떨림, 배고픔, 당뇨병', ward: '당뇨병과 호르몬은 내분비내과', order: '닦고, 끼우고, 찌르고, 대고, 버린다', sos: '혈당이 낮은데 삼킬 수 있으면 빨리 흡수되는 단것. 먼저 간호사에게 알리고 곁을 지켜요. 기름진 것은 느려요.' },
    c3: { see: '다리 수술, 검사실로 이동', ward: '뼈와 관절은 정형외과', order: '놓고, 잠그고, 접고, 앉히고, 올리고, 출발한다', sos: '어지럽다고 하면 걷기를 멈추고 먼저 앉혀요. 혼자 두지 않아요.' },
    c4: { see: '배 수술 상처, 젖은 거즈', ward: '수술한 환자는 외과', order: '손, 확인, 먼 쪽, 가까운 쪽, 집게, 버리기', sos: '젖거나 찢어진 멸균 포장은 통째로 쓰지 않아요.' },
    c5: { see: '기침, 감염병 의심, 격리 지시', ward: '옮을 수 있는 병은 격리병동', order: '손, 가운, 마스크, 고글, 장갑. “손가마고장”', sos: '벗을 때는 가장 더러운 장갑이 먼저, 숨길을 지키는 마스크가 맨 나중.' },
    c6: { see: '태어난 지 며칠, 노란 얼굴', ward: '갓난아기는 신생아실', order: '벗기고, 가리고, 켜고, 돌리고, 잰다', sos: '먹일 때는 빛을 쉬어요. 안대도 벗기고 눈을 맞춰요.' },
    c7: { see: '고령, 밤에 혼자 일어남, 미끄러질 뻔함', ward: '넘어지기 쉬운 어르신은 노인병동', order: '잠그고, 낮추고, 올리고, 쥐여 주고, 켠다', sos: '바닥의 물은 본 사람이 바로 치워요.' },
    c8: { see: '반응 없음, 숨 없음', ward: '1초가 급한 환자는 응급실', order: '켜고, 닦고, 붙이고, 떨어지고, 누르고, 다시 압박', sos: '분석하거나 충격을 줄 때는 아무도 환자에게 닿으면 안 돼요.' },
    c9: { see: '연기, 몰려든 사람들', ward: '불을 보면 알리고 신고하기가 첫째. 엘리베이터는 타지 않아요', order: '스스로 걷는 사람부터, 도움이 많이 필요한 환자는 그다음, 직원은 맨 나중', sos: '문손잡이가 뜨거우면 그 너머가 불이에요. 열지 말고 돌아가요.' } };
  const PG = ['환자', '도구', '순서', '돌발', '숫자'];
  const page = (k, i) => { const b = BOOK[k.id]; return [
    `<h3>이런 모습이 보이면</h3><p class="bg">${b.see}</p><h3>${k.w ? '병동 고르는 법' : '가장 먼저 할 일'}</h3><p class="bg">${b.ward}</p>`,
    `<h3>찾을 물건 ${k.need.length}가지</h3><div class="bits">${k.need.map(x => `<div>${pic(x)}<p><b>${IT[x][0]}</b>${x === 'glove' && k.id === 'c4' ? '상처에 쓸 멸균 물품을 만질 때 껴요' : USE[x]}</p></div>`).join('')}</div>`,
    `<h3>이렇게 외워요</h3><p class="bg">${b.order}</p><ol>${k.steps.map(s => `<li>${s}</li>`).join('')}</ol>`,
    `<h3>갑자기 일이 생기면</h3><p class="bg">${b.sos}</p>`,
    `<h3>문을 여는 숫자</h3><p class="bg">${k.memo}</p><p>${k.lock[0]}</p>`][i]; };
  const book = (k, i) => `<div class="nb"><div class="nbt">${PG.map((n, x) => `<button data-pg="${x}" aria-pressed="${x === i}">${n}</button>`).join('')}</div><div class="nbp">${page(k, i)}</div><div class="nbn"><button data-pg="${i - 1}"${i ? '' : ' disabled'}>이전 쪽</button><span>${i + 1} / 5</span><button data-pg="${i + 1}"${i < 4 ? '' : ' disabled'}>다음 쪽</button></div></div>`;
  const turn = (box, k, i) => { box.innerHTML = book(k, i); box.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => turn(box, k, +b.dataset.pg)); };
  /* 게임 중에 펼치기. 진행은 그대로 남습니다. */
  function peek() {
    X.peek = true; const d = document.createElement('dialog'); d.className = 'nbd'; d.setAttribute('aria-label', '힌트 수첩'); d.innerHTML = '<div class="nbb"></div><button class="btn go cl">덮고 계속하기</button>'; $('.esc').append(d); turn(d.firstChild, X.k, X.pg); d.querySelector('.cl').onclick = () => d.close(); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); }; d.showModal();
  }
  /* 들어가기 전에 읽기 */
  function ready(k) {
    X = null; const old = g().best[k.id];
    paint(`<div class="etop"><a href="#/escape">사건 목록</a><b>${k.title}</b><span></span></div><h1>들어가기 전에, 힌트 수첩</h1><p class="sub2">다섯 쪽만 넘겨 보세요. 게임 중에도 다시 펼칠 수 있고, 별은 줄지 않아요.</p><div id="nb"></div><div class="stack"><button class="btn go" id="in">방으로 들어가기</button>${old ? `<p class="sub2">${old.n ? '수첩 없이 나온 방이에요. 대단해요!' : '이번에는 수첩을 펼치지 않고 나와 보세요. 금색 배지를 받아요.'}</p>` : ''}</div>`);
    turn($('#nb'), k, 0); $('#in').onclick = () => start(k);
  }
  /* 전체 수첩: 병동 표와 방별 수첩 */
  function allbook() {
    X = null; const b = g().best, W = [['resp', '숨이 참, 가래, 폐렴'], ['endo', '당뇨병, 저혈당'], ['ortho', '뼈, 관절, 깁스'], ['surg', '배 수술, 상처'], ['iso', '옮을 수 있는 병'], ['nb', '갓 태어난 아기'], ['er', '쓰러짐, 숨 없음'], ['old', '고령, 넘어질 위험'], ['uro', '소변, 전립선, 결석'], ['csr', '쓴 기구를 씻고 멸균']];
    const T = [...new Set(CALLS.map(c => c[2]))].map(x => TBY[x]);
    paint(`<div class="etop"><a href="#/escape">사건 목록</a><b>힌트 수첩</b><span></span></div><h1>방마다 한 권</h1><div class="bkl">${CASES.map((k, i) => !i || b[CASES[i - 1].id] ? `<a href="#/escape/${k.id}"><i>${i + 1}</i><b>${k.title}</b><span>${BOOK[k.id].see}</span></a>` : `<div><i>${i + 1}</i><b>잠긴 문</b><span>앞의 방을 나오면 펼쳐져요</span></div>`).join('')}</div>
      <h1>어떤 환자는 어느 병동?</h1><div class="nb"><div class="nbp"><dl class="wt">${W.map(([w, t]) => `<div><dt>${t}</dt><dd>${WARD[w]}</dd></div>`).join('')}</dl></div></div>
      <h1>이럴 때 이 도구</h1><div class="nb"><div class="nbp"><div class="bits">${T.map(t => `<div>${fig(t, -1)}<p><b>${t.n.replace(/ \(.*/, '')}</b>${t.u}</p></div>`).join('')}</div></div></div><div class="stack"><a class="btn go" href="#/escape/rush">긴급 호출 해 보기</a></div>`);
  }

  /* ---------- 방 그림 ---------- */
  const SPOT = { cab: '유리장', drw: '서랍장', cart: '처치 카트', bed: '침대 밑', sink: '세면대', brd: '게시판' };
  const JOKE = ['“내 요구르트 먹은 사람, 자수하면 용서함.” 수간호사 백', '“신규 선생님, 뛰지 말고 빨리 걸으세요.”', '“체중계는 거짓말을 안 합니다. 그래서 미워요.”', '“커피는 셀프, 손위생도 셀프.”', '“오늘의 식단: 미역국. 시험 보는 사람은 비켜 가세요.”'];
  const HIT = { brd: [120, 38, 68, 56], cab: [40, 60, 74, 128], sink: [280, 100, 42, 100], bed: [190, 226, 74, 44], drw: [114, 144, 36, 58], cart: [14, 190, 96, 94] };
  function scene(k, st2) {
    const n = CASES.indexOf(k), flip = n % 2, wall = ['#3d5a73', '#5a4a72', '#3f6654', '#7a5548', '#4b4f7d', '#28527a', '#5e5a3c', '#7a3f4a', '#6b3a24'][n], seen = s => st2.seen.has(s) ? ' seen' : '';
    const hot = (s, body, x, y) => `<g class="hot${seen(s)}" data-s="${s}" tabindex="0" role="button" aria-label="${SPOT[s]} 열어 보기"><rect x="${HIT[s][0]}" y="${HIT[s][1]}" width="${HIT[s][2]}" height="${HIT[s][3]}" fill="transparent"/>${body}<g class="tagg"><circle cx="${x}" cy="${y}" r="10"/><path d="M${x - 4} ${y}l3 4l6 -7"/></g></g>`;
    const who = { bed: '#ffe0c2', iso: '#ffe0c2', floor: '#ffe0c2', baby: '#ffd9a0' }[k.who];
    const bed = k.who === 'fire' ? '' : k.who === 'floor' ? `<g><ellipse cx="214" cy="262" rx="78" ry="11" fill="#0004"/><rect x="160" y="238" width="96" height="24" rx="12" fill="#5b7fa6" stroke="#14202b" stroke-width="2.500"/><circle cx="146" cy="248" r="15" fill="${who}" stroke="#14202b" stroke-width="2.500"/><path d="M256 244h36M256 256h36" stroke="#2c3a48" stroke-width="9" stroke-linecap="round"/><path d="M134 242q12 -14 24 0" fill="#4a3524"/><path d="M138 250h5M149 250h5" stroke="#14202b" stroke-width="2" stroke-linecap="round"/></g>`
      : k.who === 'baby' ? `<g><rect x="164" y="176" width="112" height="46" rx="12" fill="#cfe9ff" fill-opacity=".8" stroke="#14202b" stroke-width="2.500"/><ellipse cx="226" cy="204" rx="34" ry="13" fill="#fff" stroke="#14202b" stroke-width="2"/><circle cx="186" cy="200" r="13" fill="${who}" stroke="#14202b" stroke-width="2.500"/><path d="M181 200q2 -3 4 0m4 0q2 -3 4 0M184 206q3 3 6 0" stroke="#14202b" stroke-width="1.500" fill="none"/><path d="M176 222v38M264 222v38" stroke="#dfe6ec" stroke-width="6"/><path d="M160 170L182 110H258L280 170z" fill="#7cc4ff" fill-opacity=".35"/></g>`
      : `<g><path d="M150 208v50M292 208v50" stroke="#c9d3db" stroke-width="7"/><rect x="146" y="196" width="150" height="18" rx="4" fill="#dfe6ec" stroke="#14202b" stroke-width="2.500"/><rect x="150" y="178" width="38" height="20" rx="8" fill="#fff" stroke="#14202b" stroke-width="2.500"/><path d="M186 198q4 -26 50 -24q52 -2 56 24z" fill="${['#7fb7a4', '#e0a458', '#8fa8d8', '#d98f8f', '#a9b96a', '#7fb7a4', '#c79ad0'][n] || '#7fb7a4'}" stroke="#14202b" stroke-width="2.500"/><circle cx="178" cy="174" r="15" fill="${who}" stroke="#14202b" stroke-width="2.500"/><path d="M165 169q12 -16 26 0" fill="${n === 6 || n === 0 ? '#d8dde2' : '#4a3524'}"/><path d="M172 175h3M182 175h3M173 182q5 ${n === 6 ? 4 : -4} 10 0" stroke="#14202b" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
    const under = k.who === 'floor' ? '<rect x="250" y="272" width="60" height="20" rx="4" fill="#8a5a2b" stroke="#14202b" stroke-width="2.500"/><path d="M270 272v-6h20v6" fill="none" stroke="#14202b" stroke-width="2.500"/>' : '<rect x="196" y="230" width="62" height="30" rx="4" fill="#8a5a2b" stroke="#14202b" stroke-width="2.500"/><path d="M196 242h62M218 238h18v8h-18z" fill="#e8c48a" stroke="#14202b" stroke-width="2"/>';
    const m = (d, f, s = 2.5) => `<path d="${d}" fill="${f}" stroke="#14202b" stroke-width="${s}" stroke-linejoin="round"/>`;
    return `<svg class="scene" viewBox="0 0 360 300" role="group" aria-label="${k.title}"><g${flip ? ' transform="translate(360 0) scale(-1 1)"' : ''}>
      <path d="M0 0H360V300H0z" fill="${wall}"/><path d="M36 26H324V200H36z" fill="#fff" fill-opacity=".13"/><path d="M0 300L36 200H324L360 300z" fill="#c8b79a"/><path d="M0 300L36 200H324L360 300M90 200L50 300M144 200L128 300M198 200L206 300M252 200L284 300M22 238H338" fill="none" stroke="#0003" stroke-width="1.500"/><path d="M0 0L36 26V200L0 300M360 0L324 26V200L360 300" fill="#0002" stroke="#0004"/>
      <rect x="196" y="40" width="76" height="62" fill="#101d38" stroke="#e8edf2" stroke-width="5"/><circle cx="254" cy="58" r="9" fill="#ffe9a8"/><path d="M200 100v-18h10v-12h12v20h12v-14h10v22" fill="#26375e"/><path d="M234 40v62" stroke="#e8edf2" stroke-width="3"/>
      ${k.who === 'fire' ? '<path d="M210 200q-22 -44 8 -70q-2 24 14 28q-4 -36 22 -54q-4 34 20 50q14 24 -4 46z" fill="#ff7a1a"/><path d="M226 200q-10 -24 8 -38q4 18 18 20q8 10 0 18z" fill="#ffd23f"/><path d="M36 60q60 -34 120 -8t170 -16V26H36z" fill="#30343a" fill-opacity=".6"/>' : ''}
      ${hot('brd', m('M126 44h56v44h-56z', '#c89a5a') + m('M133 51h18v14h-18z', '#fff', 1.5) + m('M156 54h18v20h-18z', '#ffe27a', 1.5) + m('M134 70h16v12h-16z', '#bfe3ff', 1.5), 178, 48)}
      ${hot('cab', m('M44 66h66v132H44z', '#e8eef2') + m('M49 72h26v72H49zM79 72h26v72H79z', '#a9d3e6') + m('M49 150h26v42H49zM79 150h26v42H79z', '#cfd8df') + '<path d="M53 96h18M83 96h18M53 120h18M83 120h18" stroke="#14202b" stroke-width="2"/><path d="M55 95v-9h5v9M64 95v-12h4v12M86 95v-10h6v10M86 119v-8h10v8M55 119v-11h8v11" fill="#fff" stroke="#14202b"/>', 104, 72)}
      ${hot('sink', m('M282 146h40v14h-40z', '#fff') + m('M290 160h24l-4 40h-16z', '#dfe6ec') + '<path d="M302 146v-14q0 -7 -9 -7" fill="none" stroke="#dfe6ec" stroke-width="5"/>' + m('M286 104h30v18h-30z', '#bfe3ff'), 316, 108)}
      ${bed}${hot('bed', under, k.who === 'floor' ? 306 : 254, k.who === 'floor' ? 272 : 234)}
      ${hot('drw', m('M114 148h34v52h-34z', '#b98a5e') + '<path d="M114 165h34M114 182h34M127 157h8M127 174h8M127 191h8" stroke="#14202b" stroke-width="2.500"/>', 146, 150)}
      ${hot('cart', m('M20 208h88v10H20z', '#e8eef2') + m('M26 218h76v8H26zM24 252h80v9H24z', '#9fb0bd') + '<path d="M26 218v52M102 218v52" stroke="#dfe6ec" stroke-width="5"/>' + m('M34 194h18v14H34z', '#8fd3a8') + m('M58 188h12v20H58z', '#a9d3f0') + m('M78 198h22v10H78z', '#ffd86b') + m('M36 238h30v14H36zM72 234h22v18H72z', '#e5545e') + '<circle cx="28" cy="276" r="6" fill="#2b3640"/><circle cx="100" cy="276" r="6" fill="#2b3640"/>', 104, 206)}
      <g class="hot door" data-s="door" tabindex="0" role="button" aria-label="잠긴 문"><path d="M332 60L356 44V284L332 222z" fill="${st2.open ? '#ffe9a8' : '#7c4f2c'}" stroke="#14202b" stroke-width="2.500"/><rect x="334" y="140" width="13" height="24" rx="3" fill="#1b2430" stroke="#ffd23f" stroke-width="1.500"/><circle cx="340.500" cy="147" r="2.500" fill="${st2.open ? '#5fe08d' : '#ff5a5a'}"/></g></g></svg>`;
  }

  /* ---------- 진행 ---------- */
  const g = () => st.g ||= { best: {} };
  let X = null;
  const paint = (h, up = true) => { main.innerHTML = `<div class="esc">${h}</div>`; const n = $('.nbk'); if (n) n.onclick = peek; if (up) scrollTo(0, 0); };
  const hearts = () => `<span class="hts" role="img" aria-label="남은 마음 ${X.h}">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21C-4 10 5 -1 12 7C19 -1 28 10 12 21z" fill="${i <= X.h ? '#ff5a6e' : 'none'}" stroke="#ff5a6e" stroke-width="1.500"/></svg>`).join('')}</span>`;
  const STEP = ['호출', '도구 찾기', '처치', '돌발', '탈출'];
  const bar = i => { X.pg = i; return `<div class="etop"><a href="#/escape">나가기</a><b>${X.k.title}</b>${hearts()}</div><ol class="estep">${STEP.map((n, k) => `<li${k === i ? ' aria-current="step"' : k < i ? ' class="ok"' : ''}>${n}</li>`).join('')}</ol><button class="nbk">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1H5z" fill="#ffe27a" stroke="#33270a" stroke-width="1.600"/><path d="M8.500 3v18M11.500 8h5M11.500 12h5" stroke="#33270a" stroke-width="1.600"/></svg>'}힌트 수첩 펼치기</button>`; };
  const hurt = (why, item) => { X.miss++; X.h--; X.note.push(why); if (X.h > 0) return false; paint(`<div class="efin"><h1>잠깐, 숨을 골라요</h1><p>마음을 모두 썼어요. 병원에서도 모르면 멈추고 물어보는 것이 맞아요.</p><ul class="wrn">${X.note.slice(-5).map(n => `<li>${n}</li>`).join('')}</ul><div class="stack"><button class="btn go" id="re">수첩 보고 다시 도전</button>${X.k.tool ? `<a class="btn" href="#/tool/${X.k.tool}">${TBY[X.k.tool].n} 사용설명 보기</a>` : ''}<a class="btn" href="#/escape">사건 목록</a></div></div>`); const k = X.k; $('#re').onclick = () => ready(k); return true; };

  function list() {
    X = null; const b = g().best, open = i => !i || b[CASES[i - 1].id], total = CASES.reduce((s, k) => s + (b[k.id]?.s || 0), 0), now = CASES.findIndex((k, i) => open(i) && !b[k.id]);
    paint(`<div class="cover">${scene(CASES[Math.max(0, now)], { seen: new Set() }).replace(/tabindex="0" role="button"/g, '')}<div><p><a class="bkh" href="#/">생존 길로</a></p><h1>방탈출: 야간 근무</h1><p>새벽 1시, 모든 병동의 문이 잠겼어요. 환자를 돌봐야 문이 열립니다.</p>${now >= 0 ? `<a class="btn go" href="#/escape/${CASES[now].id}">${now ? '수첩 보고 다음 방으로' : '힌트 수첩 보고 시작'}</a>` : '<p><b>해가 떴어요. 아홉 개의 방을 모두 나왔습니다!</b></p>'}</div></div>
      <div class="doors">${CASES.map((k, i) => { const d = b[k.id], o = open(i); return `<${o ? `a href="#/escape/${k.id}"` : 'div'} class="dr${d ? ' ok' : o ? ' now' : ''}"><i>${d ? '<svg viewBox="0 0 24 24"><path d="M5 13l5 5L20 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>' : i + 1}</i><b>${o ? k.title : '잠긴 문'}</b><small>${d ? `${'★'.repeat(d.s)}${'☆'.repeat(3 - d.s)}${d.n ? '<br><em>수첩 없이</em>' : ''}` : o ? '지금 열 수 있어요' : '앞의 방을 먼저'}</small></${o ? 'a' : 'div'}>`; }).join('')}</div>
      <p class="tot">모은 별 ${total} / ${CASES.length * 3}</p>
      <a class="bk1" href="#/escape/book"><b>힌트 수첩</b><span>병동 고르는 법, 찾을 도구, 순서, 비밀번호 숫자를 먼저 익혀요</span></a>
      <a class="rush" href="#/escape/rush"><b>긴급 호출 10건</b><span>12초 안에 병동과 도구를 고르기. ${g().rush ? `최고 ${g().rush}건` : '아직 기록이 없어요'}</span></a>
      <p class="mute small">게임 속 환자는 모두 지어낸 인물이에요. 실제 환자에게는 병원 지침과 간호사의 지시를 따르세요.</p>`);
  }
  function play(id) {
    const i = CASES.findIndex(k => k.id === id); if (id === 'rush') return rush(); if (id === 'book') return allbook(); if (i < 0 || i && !g().best[CASES[i - 1].id]) return list();
    ready(CASES[i]);
  }
  function start(k) {
    const i = CASES.indexOf(k), sp = shuffle(['cab', 'drw', 'cart', 'bed', 'sink']), box = { cab: [], drw: [], cart: [], bed: [], sink: [], brd: [] };
    shuffle([...k.need, ...k.decoy.map(d => d[0])]).forEach((x, n) => box[sp[n % 5]].push(x));
    const ms = shuffle(['brd', ...sp])[0];
    X = { k, h: 5, miss: 0, peek: false, note: [], box, ms, memo: false, seen: new Set(), got: [], out: new Set(), t: performance.now(), joke: JOKE[i % JOKE.length] }; call();
  }
  function call(bad) {
    const k = X.k, o = X.co ||= shuffle(k.copts ? k.copts.map(([n, r]) => ({ n, r })) : k.opts.map(w => ({ n: WARD[w], r: w === k.w })));
    paint(`${bar(0)}<div class="chart"><p class="say2">${esc(k.say)}</p><dl><dt>환자 기록</dt><dd>${k.chart}</dd></dl></div><h1>${k.ask || '어느 병동으로 갈까요?'}</h1><div class="eo">${o.map((x, i) => `<button data-i="${i}"${X.cb?.has(i) ? ' disabled class="no"' : ''}>${x.n}</button>`).join('')}</div><p class="emsg" aria-live="polite">${bad || ''}</p>`, !bad);
    main.querySelectorAll('.eo button').forEach(b => b.onclick = () => { const x = o[b.dataset.i]; if (x.r) return say('맞아요!', `${k.why} ${k.go}`, '방으로 들어가기', () => find()); (X.cb ||= new Set()).add(+b.dataset.i); if (!hurt(`${k.title}: ${k.why}`)) call(k.copts ? '지금 가장 급한 일은 아니에요.' : '이 환자가 있는 곳이 아니에요. 기록을 다시 보세요.'); });
  }
  function say(h, body, btn, cb) { paint(`<div class="efin"><h1>${h}</h1><p>${body}</p><div class="stack"><button class="btn go" id="ok">${btn}</button></div></div>`); $('#ok').onclick = cb; $('#ok').focus({ preventScroll: true }); }
  function find(sp, msg, up = true) {
    const k = X.k, all = X.got.length === k.need.length, left = sp && sp !== 'door' ? X.box[sp].filter(x => !X.got.includes(x) && !X.out.has(x)) : [];
    paint(`${bar(1)}<div class="mis"><b>${k.chart}</b><span>필요한 물건 ${X.got.length} / ${k.need.length}</span></div>${scene(k, X)}
      <div class="pan" aria-live="polite">${msg ? `<p class="emsg">${msg}</p>` : ''}${sp && sp !== 'door' ? `<h2>${SPOT[sp]}</h2><div class="its">${left.map(x => `<button data-x="${x}">${pic(x)}<b>${IT[x][0]}</b></button>`).join('')}</div>${X.ms === sp ? `<p class="stick">${k.memo}</p>` : sp === 'brd' ? `<p class="stick">${X.joke}</p>` : ''}${!left.length && sp !== 'brd' && X.ms !== sp ? '<p>텅 비었어요.</p>' : ''}` : msg ? '' : '<p>방 안의 물건을 눌러 열어 보세요. 이 환자에게 필요한 것만 챙겨요.</p>'}</div>
      <div class="belt2">${k.need.map((_, i) => X.got[i] ? `<div class="sl2 on">${pic(X.got[i])}<small>${IT[X.got[i]][0]}</small></div>` : `<div class="sl2">?</div>`).join('')}</div>
      ${all ? '<div class="stack"><button class="btn go" id="tr">다 모았어요! 처치 시작</button></div>' : ''}`, up);
    main.querySelectorAll('.hot').forEach(h => { const f = () => { const s = h.dataset.s; if (s === 'door') return find(null, all ? '처치를 마치면 비밀번호를 넣을 수 있어요.' : '잠겨 있어요. 환자를 돌봐야 열려요.', false); X.seen.add(s); if (X.ms === s) X.memo = true; find(s, '', false); }; h.onclick = f; h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    main.querySelectorAll('.its button').forEach(b => b.onclick = () => { const x = b.dataset.x; if (k.need.includes(x)) { X.got.push(x); return find(sp, `${IT[x][0]}, 챙겼어요.`, false); } X.out.add(x); const why = k.decoy.find(d => d[0] === x)[1]; if (!hurt(`${IT[x][0]}: ${why}`)) find(sp, `${IT[x][0]}? ${why}`, false); });
    if ($('#tr')) $('#tr').onclick = () => treat();
  }
  function treat(put = 0, bad = -1, up = true) {
    const k = X.k, o = X.so ||= shuffle(k.steps.map((_, i) => i)), done = put === k.steps.length;
    paint(`${bar(2)}<h1>${k.sq || '처치할 순서대로 누르세요'}</h1><ol class="ord">${k.steps.slice(0, put).map(s => `<li><b>${s}</b></li>`).join('')}</ol><div class="eo">${o.filter(i => i >= put).map(i => `<button data-i="${i}"${i === bad ? ' class="no"' : ''}>${k.steps[i]}</button>`).join('')}</div><p class="emsg" aria-live="polite">${bad >= 0 ? '그건 조금 뒤예요. 먼저 할 일을 찾아보세요.' : ''}</p>${done ? '<div class="stack"><button class="btn go" id="ok">다음</button></div>' : ''}`, up);
    main.querySelectorAll('.eo button').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === put) treat(put + 1, -1, false); else { X.miss++; X.note.push(`순서: ${k.steps[put]} 다음에 ${k.steps[i] === k.steps[put + 1] ? k.steps[i] : '나머지'}`); treat(put, i, false); } });
    if (done) $('#ok').onclick = () => sos();
  }
  function sos(msg) {
    const k = X.k, [q, os] = k.sos, o = X.oo ||= shuffle(os);
    paint(`${bar(3)}<div class="alarm"><b>돌발 상황!</b><p>${q}</p></div><h1>어떻게 할까요?</h1><div class="eo">${o.map((x, i) => `<button data-i="${i}"${X.ob?.has(i) ? ' disabled class="no"' : ''}>${x[0]}</button>`).join('')}</div><p class="emsg" aria-live="polite">${msg || ''}</p>`, !msg);
    main.querySelectorAll('.eo button').forEach(b => b.onclick = () => { const x = o[b.dataset.i]; if (x[1]) return say('잘했어요!', `${x[2]} 환자가 안정됐어요. 이제 문을 열 차례예요.`, '문으로 가기', () => lock('')); (X.ob ||= new Set()).add(+b.dataset.i); if (!hurt(x[2])) sos(x[2]); });
  }
  function lock(v, msg, bad) {
    const k = X.k, [q, code] = k.lock;
    paint(`${bar(4)}<h1>문 비밀번호</h1><p class="lq">${q}</p><div class="kd${bad ? ' shake' : ''}" aria-live="polite">${[...code].map((_, i) => `<b>${v[i] ?? ''}</b>`).join('')}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'm'].map(n => n === 'x' ? '<button data-k="x">지움</button>' : n === 'm' ? '<button data-k="m">메모</button>' : `<button data-k="${n}">${n}</button>`).join('')}</div>${X.sm ? `<p class="stick">${k.memo}</p>` : ''}<p class="emsg" aria-live="polite">${msg || ''}</p>`, !v && !bad && !msg && !X.sm);
    main.querySelectorAll('.kp button').forEach(b => b.onclick = () => { const n = b.dataset.k; if (n === 'x') return lock(v.slice(0, -1), '', false); if (n === 'm') { X.sm = true; return lock(v, X.memo ? '방에서 찾은 메모예요.' : '메모를 못 찾았군요. 동료가 알려 줬어요.'); } v += n; if (v.length < code.length) return lock(v); if (v === code) return clear(); if (!hurt(`${q}: ${code}`)) lock('', '열리지 않아요. 다시 생각해 보세요.', true); });
  }
  function clear() {
    const k = X.k, s = X.miss === 0 ? 3 : X.miss <= 2 ? 2 : 1, sec = Math.round((performance.now() - X.t) / 1000), b = g().best, old = b[k.id], i = CASES.indexOf(k), nx = CASES[i + 1];
    b[k.id] = { s: Math.max(s, old?.s || 0), t: Math.min(sec, old?.t || 1e9), n: old?.n || (X.peek ? 0 : 1) }; save(); X.open = true;
    paint(`<div class="efin win2"><div class="opn"><svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H360V190H0z" fill="#ffe1a0"/><path d="M0 0L130 62V128L0 190z" fill="#f3b96a"/><path d="M360 0L230 62V128L360 190z" fill="#f3b96a"/><path d="M0 190L130 128H230L360 190z" fill="#c98f52"/><rect x="130" y="62" width="100" height="66" fill="#fff3cf"/><circle cx="180" cy="112" r="24" fill="#ff9a3c"/><path d="M130 118h100v10H130z" fill="#6f8f5a"/><path d="M46 34l40 18v92l-40 22zM314 34l-40 18v92l40 22z" fill="#8a5a2b" stroke="#5c3b1f" stroke-width="3"/></svg><i></i></div><h1>${nx ? '철컥! 문이 열렸어요' : '해가 떠요. 근무 끝!'}</h1><p class="star" aria-label="별 ${s}개">${'★'.repeat(s)}<span>${'★'.repeat(3 - s)}</span></p><p>${Math.floor(sec / 60)}분 ${sec % 60}초 걸렸어요.${old && s > old.s ? ' 별을 더 모았어요!' : ''}</p>${X.peek ? '' : '<p class="bdg">수첩을 펼치지 않고 탈출!</p>'}${X.note.length ? `<h2>오늘 배운 것</h2><ul class="wrn">${[...new Set(X.note)].slice(0, 5).map(n => `<li>${n}</li>`).join('')}</ul>` : '<p>한 번도 틀리지 않았어요. 수간호사님이 요구르트를 주셨습니다.</p>'}
      <div class="stack">${nx ? `<a class="btn go" href="#/escape/${nx.id}">다음 방: ${nx.title}</a>` : ''}${k.tool ? `<a class="btn" href="#/tool/${k.tool}">${TBY[k.tool].n} 사용설명 보기</a>` : '<a class="btn" href="#/note/19">황달과 광선요법 노트 보기</a>'}<a class="btn" href="#/escape">사건 목록</a></div></div>`);
  }
  /* ---------- 긴급 호출 ---------- */
  function rush() {
    X = null; const q = shuffle(CALLS).slice(0, 10).map((c, i) => { const w = i % 2 === 0, t = TBY[c[2]], bad = c[3].split(' '); const o = w ? shuffle([c[1], ...shuffle(Object.keys(WARD).filter(x => x !== c[1] && !bad.includes(x))).slice(0, 3)]) : shuffle([t, ...shuffle(TOOLS.filter(x => x.f !== t.f && !['hand', 'steth', 'bp', 'temp', 'spo2', 'bed', 'glove', 'ppe', 'waste'].includes(x.id))).slice(0, 3)]); return { c, w, t, o }; });
    let i = 0, ok = 0, id = 0; const miss = [];
    const next = () => {
      if (i === q.length) { const r = g(), top = ok > (r.rush || 0); if (top) r.rush = ok; save(); return paint(`<div class="efin"><h1>${ok}건 해결!</h1><p>${top ? '최고 기록이에요. ' : ''}${ok === 10 ? '병동의 전설이 됐어요.' : ok >= 7 ? '선배들이 이름을 외우기 시작했어요.' : '괜찮아요. 신규 때는 다 헤매요.'}</p>${miss.length ? `<h2>놓친 호출</h2><ul class="wrn">${miss.map(m => `<li>“${m.c[0]}”<br><b>${WARD[m.c[1]]}, ${m.t.n}</b></li>`).join('')}</ul>` : ''}<div class="stack"><button class="btn go" id="re">다시 하기</button><a class="btn" href="#/escape">사건 목록</a></div></div>`), $('#re').onclick = rush; }
      const { c, w, t, o } = q[i], t0 = performance.now(); let end = false;
      paint(`<div class="etop"><a href="#/escape">나가기</a><b>긴급 호출 ${i + 1} / 10</b><span>${ok}건 해결</span></div><div class="tmr"><i id="tm"></i></div><div class="chart"><p class="say2">${c[0]}</p></div><h1>${w ? '어느 병동일까요?' : '무엇을 들고 갈까요?'}</h1><div class="${w ? 'eo' : 'its'}">${o.map((x, n) => w ? `<button data-n="${n}">${WARD[x]}</button>` : `<button data-n="${n}">${fig(x, -1)}<b>${x.n.replace(/ \(.*/, '')}</b></button>`).join('')}</div><p class="emsg" aria-live="polite"></p>`);
      const here = $('#tm'), right = o.findIndex(x => x === (w ? c[1] : t));
      const fin = n => { if (end) return; end = true; clearInterval(id); const y = n === right; if (y) ok++; else miss.push(q[i]); main.querySelectorAll('[data-n]').forEach(b => { b.disabled = true; if (+b.dataset.n === right) b.classList.add('yes'); else if (+b.dataset.n === n) b.classList.add('no'); }); $('.emsg').textContent = y ? '좋아요!' : n === -1 ? '시간이 지났어요.' : `정답은 ${w ? WARD[c[1]] : t.n}이에요.`; i++; setTimeout(() => { if (document.body.contains(here)) next(); }, y ? 700 : 1900); };
      main.querySelectorAll('[data-n]').forEach(b => b.onclick = () => fin(+b.dataset.n));
      clearInterval(id); id = setInterval(() => { if (!document.body.contains(here)) return clearInterval(id); const s = (performance.now() - t0) / 12000; here.style.width = Math.max(0, 100 - s * 100) + '%'; if (s >= 1) fin(-1); }, 100);
    }; next();
  }
  return { route: id => id ? play(id) : list(), CASES, CALLS, IT, BOOK, USE };
})();
