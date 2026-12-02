// 기본 운동 목록 (직접 작성한 한국어 목록)
// part: chest | back | shoulder | arm | leg | core | full
// equip: body | dumbbell | barbell | machine | cable | band
// level: 입문 | 초급 | 중급

export const PARTS = [
  { id: 'chest', name: '가슴', color: '#DC2626' },
  { id: 'back', name: '등', color: '#1D4ED8' },
  { id: 'shoulder', name: '어깨', color: '#7C3AED' },
  { id: 'arm', name: '팔', color: '#DB2777' },
  { id: 'leg', name: '하체', color: '#15803D' },
  { id: 'core', name: '코어', color: '#B45309' },
  { id: 'full', name: '전신', color: '#0F766E' },
];

export const EQUIPS = [
  { id: 'body', name: '맨몸' },
  { id: 'dumbbell', name: '덤벨' },
  { id: 'barbell', name: '바벨' },
  { id: 'machine', name: '머신' },
  { id: 'cable', name: '케이블' },
  { id: 'band', name: '밴드' },
];

const E = (id, name, part, equip, level, muscles) => ({ id, name, part, equip, level, muscles });

export const EXERCISES = [
  // 가슴
  E('bench-press', '벤치프레스', 'chest', 'barbell', '중급', '대흉근, 삼두, 전면 삼각근'),
  E('incline-bench-press', '인클라인 벤치프레스', 'chest', 'barbell', '중급', '윗가슴, 전면 삼각근'),
  E('db-bench-press', '덤벨 프레스', 'chest', 'dumbbell', '초급', '대흉근, 삼두'),
  E('incline-db-press', '인클라인 덤벨 프레스', 'chest', 'dumbbell', '초급', '윗가슴, 전면 삼각근'),
  E('db-fly', '덤벨 플라이', 'chest', 'dumbbell', '초급', '대흉근'),
  E('push-up', '푸시업', 'chest', 'body', '초급', '대흉근, 삼두, 코어'),
  E('knee-push-up', '무릎 대고 푸시업', 'chest', 'body', '입문', '대흉근, 삼두'),
  E('wall-push-up', '벽 푸시업', 'chest', 'body', '입문', '대흉근, 삼두'),
  E('chest-press-machine', '체스트 프레스 머신', 'chest', 'machine', '입문', '대흉근, 삼두'),
  E('cable-fly', '케이블 플라이', 'chest', 'cable', '중급', '대흉근'),
  E('dips', '딥스', 'chest', 'body', '중급', '아랫가슴, 삼두'),
  // 등
  E('barbell-row', '바벨 로우', 'back', 'barbell', '중급', '광배근, 능형근, 이두'),
  E('one-arm-db-row', '원암 덤벨 로우', 'back', 'dumbbell', '초급', '광배근, 능형근'),
  E('lat-pulldown', '랫풀다운', 'back', 'machine', '입문', '광배근, 이두'),
  E('seated-cable-row', '시티드 케이블 로우', 'back', 'cable', '입문', '광배근, 능형근, 승모근'),
  E('pull-up', '턱걸이', 'back', 'body', '중급', '광배근, 이두'),
  E('neutral-grip-pull-up', '뉴트럴 그립 턱걸이', 'back', 'body', '중급', '광배근, 이두, 상완요골근'),
  E('chin-up', '친업', 'back', 'body', '중급', '광배근, 이두'),
  E('assisted-pull-up', '어시스트 턱걸이', 'back', 'machine', '입문', '광배근, 이두'),
  E('deadlift', '데드리프트', 'back', 'barbell', '중급', '척추기립근, 둔근, 햄스트링'),
  E('band-row', '밴드 로우', 'back', 'band', '입문', '광배근, 능형근'),
  E('back-extension', '백 익스텐션', 'back', 'body', '초급', '척추기립근, 둔근'),
  // 어깨
  E('ohp', '오버헤드 프레스', 'shoulder', 'barbell', '중급', '전면·측면 삼각근, 삼두'),
  E('db-shoulder-press', '덤벨 숄더 프레스', 'shoulder', 'dumbbell', '초급', '전면·측면 삼각근, 삼두'),
  E('lateral-raise', '사이드 레터럴 레이즈', 'shoulder', 'dumbbell', '초급', '측면 삼각근'),
  E('rear-delt-fly', '리어 델트 플라이', 'shoulder', 'dumbbell', '초급', '후면 삼각근'),
  E('face-pull', '페이스 풀', 'shoulder', 'cable', '초급', '후면 삼각근, 승모근'),
  E('band-pull-apart', '밴드 풀 어파트', 'shoulder', 'band', '입문', '후면 삼각근, 능형근'),
  // 팔
  E('barbell-curl', '바벨 컬', 'arm', 'barbell', '초급', '이두'),
  E('db-curl', '덤벨 컬', 'arm', 'dumbbell', '입문', '이두'),
  E('hammer-curl', '해머 컬', 'arm', 'dumbbell', '입문', '이두, 전완근'),
  E('cable-pushdown', '케이블 푸시다운', 'arm', 'cable', '입문', '삼두'),
  E('overhead-triceps-ext', '오버헤드 트라이셉스 익스텐션', 'arm', 'dumbbell', '초급', '삼두'),
  E('band-curl', '밴드 컬', 'arm', 'band', '입문', '이두'),
  // 하체
  E('squat', '바벨 스쿼트', 'leg', 'barbell', '중급', '대퇴사두, 둔근, 내전근'),
  E('goblet-squat', '고블릿 스쿼트', 'leg', 'dumbbell', '초급', '대퇴사두, 둔근'),
  E('chair-squat', '의자 스쿼트', 'leg', 'body', '입문', '대퇴사두, 둔근'),
  E('bodyweight-squat', '맨몸 스쿼트', 'leg', 'body', '입문', '대퇴사두, 둔근'),
  E('romanian-deadlift', '루마니안 데드리프트', 'leg', 'barbell', '중급', '햄스트링, 둔근'),
  E('db-rdl', '덤벨 루마니안 데드리프트', 'leg', 'dumbbell', '초급', '햄스트링, 둔근'),
  E('leg-press', '레그 프레스', 'leg', 'machine', '입문', '대퇴사두, 둔근'),
  E('leg-extension', '레그 익스텐션', 'leg', 'machine', '입문', '대퇴사두'),
  E('leg-curl', '레그 컬', 'leg', 'machine', '입문', '햄스트링'),
  E('bulgarian-split-squat', '불가리안 스플릿 스쿼트', 'leg', 'dumbbell', '중급', '대퇴사두, 둔근'),
  E('jump-squat', '점프 스쿼트', 'leg', 'body', '초급', '대퇴사두, 둔근, 종아리 (순발력)'),
  E('lunge', '런지', 'leg', 'body', '초급', '대퇴사두, 둔근'),
  E('hip-thrust', '힙 쓰러스트', 'leg', 'barbell', '초급', '둔근, 햄스트링'),
  E('glute-bridge', '글루트 브릿지', 'leg', 'body', '입문', '둔근, 햄스트링'),
  E('calf-raise', '카프 레이즈', 'leg', 'body', '입문', '종아리'),
  E('band-lateral-walk', '밴드 사이드 워크', 'leg', 'band', '입문', '중둔근'),
  // 코어
  E('plank', '플랭크', 'core', 'body', '입문', '복근, 코어'),
  E('side-plank', '사이드 플랭크', 'core', 'body', '초급', '복사근'),
  E('crunch', '크런치', 'core', 'body', '입문', '복근'),
  E('dead-bug', '데드 버그', 'core', 'body', '입문', '복근, 코어'),
  E('bird-dog', '버드 독', 'core', 'body', '입문', '코어, 척추기립근'),
  E('leg-raise', '레그 레이즈', 'core', 'body', '초급', '아랫배'),
  E('pallof-press', '팰로프 프레스', 'core', 'band', '초급', '복사근, 코어 (회전 버티기)'),
  E('hollow-hold', '할로우 홀드', 'core', 'body', '초급', '복근, 코어 (몸통 고정)'),
  E('plank-shoulder-tap', '플랭크 숄더 탭', 'core', 'body', '초급', '코어, 어깨 안정근 (회전 버티기)'),
  E('suitcase-carry', '수트케이스 캐리', 'core', 'dumbbell', '초급', '복사근, 코어 (옆으로 버티기)'),
  E('cable-crunch', '케이블 크런치', 'core', 'cable', '초급', '복근'),
  // 전신·균형
  E('single-leg-stand', '한 발 서기', 'full', 'body', '입문', '균형, 발목·엉덩이 안정근'),
  E('kettlebell-swing', '케틀벨 스윙', 'full', 'dumbbell', '중급', '둔근, 햄스트링, 코어'),
  E('farmers-walk', '파머스 워크', 'full', 'dumbbell', '초급', '전완근, 승모근, 코어'),
];

export const TIME_BASED = new Set(['plank', 'side-plank', 'single-leg-stand', 'farmers-walk', 'hollow-hold', 'suitcase-carry']);
