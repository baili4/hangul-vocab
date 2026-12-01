/** 谚文四十音数据：19 辅音 + 21 元音 */
export interface HangulJamo {
  jamo: string;
  name: string;
  type: 'consonant' | 'vowel';
  group: 'basicConsonant' | 'tenseConsonant' | 'basicVowel' | 'compoundVowel';
  roman: string;
  sound: string;
  examples: { word: string; meaning: string }[];
}

export const GROUPS: { id: HangulJamo['group']; label: string; hint: string }[] = [
  { id: 'basicConsonant', label: '基本辅音', hint: '14 个 · 发音由轻到送气' },
  { id: 'tenseConsonant', label: '紧音', hint: '5 个 · 喉部紧张，不送气' },
  { id: 'basicVowel', label: '基本元音', hint: '10 个 · 所有复合元音的基础' },
  { id: 'compoundVowel', label: '复合元音', hint: '11 个 · 由基本元音组合而成' },
];

export const HANGUL_JAMO: HangulJamo[] = [
  // ── 基本辅音 14 ──
  { jamo: 'ㄱ', name: '기역', type: 'consonant', group: 'basicConsonant', roman: 'g / k', sound: '舌根抵软腭后放开。词首近似“哥”的声母，词尾喉部闭锁读 k，不爆破。', examples: [{ word: '가다', meaning: '去' }, { word: '국', meaning: '汤' }] },
  { jamo: 'ㄴ', name: '니은', type: 'consonant', group: 'basicConsonant', roman: 'n', sound: '舌尖抵上齿龈，类似“讷”的声母，鼻音从鼻腔出。', examples: [{ word: '나', meaning: '我' }, { word: '남자', meaning: '男人' }] },
  { jamo: 'ㄷ', name: '디귿', type: 'consonant', group: 'basicConsonant', roman: 'd / t', sound: '舌尖抵上齿龈后弹开，近似“得”的声母；词尾读 t。', examples: [{ word: '다리', meaning: '腿/桥' }, { word: '닫다', meaning: '关' }] },
  { jamo: 'ㄹ', name: '리을', type: 'consonant', group: 'basicConsonant', roman: 'r / l', sound: '舌尖轻弹上齿龈（闪音），词首近 l，词中近 r，词尾读 l。', examples: [{ word: '사람', meaning: '人' }, { word: '라디오', meaning: '收音机' }] },
  { jamo: 'ㅁ', name: '미음', type: 'consonant', group: 'basicConsonant', roman: 'm', sound: '双唇闭合，鼻音从鼻腔出，类似“摸”的声母。', examples: [{ word: '엄마', meaning: '妈妈' }, { word: '마음', meaning: '心' }] },
  { jamo: 'ㅂ', name: '비읍', type: 'consonant', group: 'basicConsonant', roman: 'b / p', sound: '双唇闭合后轻爆，不送气；词首近 b，词尾读 p。', examples: [{ word: '바다', meaning: '海' }, { word: '밥', meaning: '饭' }] },
  { jamo: 'ㅅ', name: '시옷', type: 'consonant', group: 'basicConsonant', roman: 's', sound: '舌尖接近硬腭形成窄缝摩擦，类似“思”；在 i 前接近汉语“西”。', examples: [{ word: '사람', meaning: '人' }, { word: '씨', meaning: '种子' }] },
  { jamo: 'ㅇ', name: '이응', type: 'consonant', group: 'basicConsonant', roman: '(无声) / ng', sound: '作初声时是“空符号”，本身不发音，只表示后面有元音；作终音时读后鼻音 ng。', examples: [{ word: '아이', meaning: '孩子' }, { word: '강', meaning: '江' }] },
  { jamo: 'ㅈ', name: '지읏', type: 'consonant', group: 'basicConsonant', roman: 'j', sound: '舌尖抵硬腭后轻擦，不送气，近似“基”的声母。', examples: [{ word: '자다', meaning: '睡' }, { word: '지금', meaning: '现在' }] },
  { jamo: 'ㅊ', name: '치읓', type: 'consonant', group: 'basicConsonant', roman: 'ch', sound: '在 ㅈ 基础上强烈送气，类似“七”的声母。', examples: [{ word: '차', meaning: '茶/车' }, { word: '친구', meaning: '朋友' }] },
  { jamo: 'ㅋ', name: '키읔', type: 'consonant', group: 'basicConsonant', roman: 'k', sound: '在 ㄱ 基础上送气，舌根用力吐气，类似“科”的声母。', examples: [{ word: '코', meaning: '鼻子' }, { word: '커피', meaning: '咖啡' }] },
  { jamo: 'ㅌ', name: '티읕', type: 'consonant', group: 'basicConsonant', roman: 't', sound: '在 ㄷ 基础上送气，舌尖用力吐气，类似“特”的声母。', examples: [{ word: '토마토', meaning: '番茄' }, { word: '타다', meaning: '乘坐' }] },
  { jamo: 'ㅍ', name: '피읖', type: 'consonant', group: 'basicConsonant', roman: 'p', sound: '在 ㅂ 基础上送气，双唇用力吐气，类似“坡”的声母。', examples: [{ word: '파', meaning: '波' }, { word: '프라다', meaning: '普拉达' }] },
  { jamo: 'ㅎ', name: '히읗', type: 'consonant', group: 'basicConsonant', roman: 'h', sound: '喉部摩擦吐气，类似“喝”的声母；在词尾常弱化。', examples: [{ word: '하나', meaning: '一' }, { word: '학교', meaning: '学校' }] },

  // ── 紧音 5 ──
  { jamo: 'ㄲ', name: '쌍기역', type: 'consonant', group: 'tenseConsonant', roman: 'kk', sound: '双 ㄱ。喉部紧张、完全不送气，比 ㄱ 更“硬”，类似突然的“嘎”。', examples: [{ word: '까치', meaning: '喜鹊' }, { word: '꿈', meaning: '梦' }] },
  { jamo: 'ㄸ', name: '쌍디귿', type: 'consonant', group: 'tenseConsonant', roman: 'tt', sound: '双 ㄷ。舌尖紧贴上齿龈后不送气地弹开，类似“达”。', examples: [{ word: '따다', meaning: '摘/乘' }, { word: '똑똑', meaning: '聪明' }] },
  { jamo: 'ㅃ', name: '쌍비읍', type: 'consonant', group: 'tenseConsonant', roman: 'pp', sound: '双 ㅂ。双唇紧闭后不送气地爆开，类似“八”的紧读。', examples: [{ word: '빠르다', meaning: '快' }, { word: '뽀뽀', meaning: '亲亲' }] },
  { jamo: 'ㅆ', name: '쌍시옷', type: 'consonant', group: 'tenseConsonant', roman: 'ss', sound: '双 ㅅ。摩擦更紧更强，气流集中，类似“咝”的紧读。', examples: [{ word: '싸다', meaning: '便宜/打架' }, { word: '쓰다', meaning: '写/苦' }] },
  { jamo: 'ㅉ', name: '쌍지읏', type: 'consonant', group: 'tenseConsonant', roman: 'jj', sound: '双 ㅈ。塞擦更紧，不送气，类似“杂”的紧读。', examples: [{ word: '짜다', meaning: '咸' }, { word: '찌개', meaning: '汤锅' }] },

  // ── 基本元音 10 ──
  { jamo: 'ㅏ', name: '아', type: 'vowel', group: 'basicVowel', roman: 'a', sound: '嘴自然张大，舌位低平，类似“阿”。', examples: [{ word: '아이', meaning: '孩子' }, { word: '가다', meaning: '去' }] },
  { jamo: 'ㅑ', name: '야', type: 'vowel', group: 'basicVowel', roman: 'ya', sound: '先发 y 再滑向 ㅏ，类似“呀”。', examples: [{ word: '야구', meaning: '棒球' }, { word: '약속', meaning: '约定' }] },
  { jamo: 'ㅓ', name: '어', type: 'vowel', group: 'basicVowel', roman: 'eo', sound: '嘴半开、舌根略后缩，类似汉语“呃”但更松，不要读成“奥”。', examples: [{ word: '어머니', meaning: '妈妈' }, { word: '거기', meaning: '那里' }] },
  { jamo: 'ㅕ', name: '여', type: 'vowel', group: 'basicVowel', roman: 'yeo', sound: '先发 y 再滑向 ㅓ，类似“哟”但嘴更放松。', examples: [{ word: '여자', meaning: '女人' }, { word: '력', meaning: '力' }] },
  { jamo: 'ㅗ', name: '오', type: 'vowel', group: 'basicVowel', roman: 'o', sound: '双唇拢圆，舌后缩，类似“哦”。', examples: [{ word: '오늘', meaning: '今天' }, { word: '보이다', meaning: '看见' }] },
  { jamo: 'ㅛ', name: '요', type: 'vowel', group: 'basicVowel', roman: 'yo', sound: '先发 y 再滑向 ㅗ，类似“哟”。', examples: [{ word: '요리', meaning: '料理' }, { word: '교통', meaning: '交通' }] },
  { jamo: 'ㅜ', name: '우', type: 'vowel', group: 'basicVowel', roman: 'u', sound: '双唇紧紧拢圆并前突，类似“乌”。', examples: [{ word: '우리', meaning: '我们' }, { word: '주다', meaning: '给' }] },
  { jamo: 'ㅠ', name: '유', type: 'vowel', group: 'basicVowel', roman: 'yu', sound: '先发 y 再滑向 ㅜ，类似“优”。', examples: [{ word: '유학', meaning: '留学' }, { word: '뉴스', meaning: '新闻' }] },
  { jamo: 'ㅡ', name: '으', type: 'vowel', group: 'basicVowel', roman: 'eu', sound: '嘴角向两边平拉、舌后部抬起，嘴形扁平；不像 ㅜ 那样圆唇。', examples: [{ word: '그림', meaning: '画' }, { word: '음악', meaning: '音乐' }] },
  { jamo: 'ㅣ', name: '이', type: 'vowel', group: 'basicVowel', roman: 'i', sound: '嘴角向两边展开，舌前部抬高，类似“衣”。', examples: [{ word: '이름', meaning: '名字' }, { word: '기다리다', meaning: '等待' }] },

  // ── 复合元音 11 ──
  { jamo: 'ㅐ', name: '애', type: 'vowel', group: 'compoundVowel', roman: 'ae', sound: '传统上由 ㅏ+ㅣ 组成；现代韩语中发音与 ㅔ 几乎相同，类似“艾”。', examples: [{ word: '애정', meaning: '爱情' }, { word: '사과', meaning: '苹果' }] },
  { jamo: 'ㅒ', name: '얘', type: 'vowel', group: 'compoundVowel', roman: 'yae', sound: 'y + ㅐ，类似“呀诶”快速连读。', examples: [{ word: '얘기', meaning: '话/故事' }] },
  { jamo: 'ㅔ', name: '에', type: 'vowel', group: 'compoundVowel', roman: 'e', sound: '嘴半开，舌前略高，类似“诶”；现代与 ㅐ 同音。', examples: [{ word: '에너지', meaning: '能源' }, { word: '세계', meaning: '世界' }] },
  { jamo: 'ㅖ', name: '예', type: 'vowel', group: 'compoundVowel', roman: 'ye', sound: 'y + ㅔ，类似“耶”。', examples: [{ word: '예쁘다', meaning: '漂亮' }, { word: '예술', meaning: '艺术' }] },
  { jamo: 'ㅘ', name: '와', type: 'vowel', group: 'compoundVowel', roman: 'wa', sound: 'ㅗ + ㅏ，类似“哇”。', examples: [{ word: '와인', meaning: '葡萄酒' }, { word: '화장실', meaning: '洗手间' }] },
  { jamo: 'ㅙ', name: '왜', type: 'vowel', group: 'compoundVowel', roman: 'wae', sound: 'ㅗ + ㅐ，类似“歪”。', examples: [{ word: '왜', meaning: '为什么' }] },
  { jamo: 'ㅚ', name: '외', type: 'vowel', group: 'compoundVowel', roman: 'oe', sound: 'ㅗ + ㅣ；现代韩语多读作 [we]，类似“威”。', examples: [{ word: '외국', meaning: '外国' }, { word: '회사', meaning: '公司' }] },
  { jamo: 'ㅝ', name: '워', type: 'vowel', group: 'compoundVowel', roman: 'wo', sound: 'ㅜ + ㅓ，类似“窝”。', examples: [{ word: '워싱턴', meaning: '华盛顿' }] },
  { jamo: 'ㅞ', name: '웨', type: 'vowel', group: 'compoundVowel', roman: 'we', sound: 'ㅜ + ㅔ，类似“威”。', examples: [{ word: '웨딩', meaning: '婚礼' }] },
  { jamo: 'ㅟ', name: '위', type: 'vowel', group: 'compoundVowel', roman: 'wi', sound: 'ㅜ + ㅣ，类似“威/俞”，嘴唇保持拢圆。', examples: [{ word: '위치', meaning: '位置' }, { word: '귀', meaning: '耳朵' }] },
  { jamo: 'ㅢ', name: '의', type: 'vowel', group: 'compoundVowel', roman: 'ui', sound: 'ㅡ + ㅣ，慢读为“依→衣”连读；词首常读 [의]，作助词时常读 [에]。', examples: [{ word: '의사', meaning: '医生' }, { word: '의자', meaning: '椅子' }] },
];
