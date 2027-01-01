import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY が設定されていません。Settings > Secrets を確認してください。');
    (err as Error & { status?: number }).status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const statusFromErr =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : NaN;

  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || statusFromErr === 403) {
    return {
      status: 403,
      message: 'APIキーが無効または権限がありません。Settings > Secrets の設定を確認してください。',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || statusFromErr === 429) {
    return {
      status: 429,
      message: 'リクエストが混み合っています（利用上限）。しばらく待ってからもう一度お試しください。',
    };
  }
  if (statusFromErr === 500 && rawMessage.includes('GEMINI_API_KEY')) {
    return { status: 500, message: rawMessage };
  }
  return {
    status: 502,
    message: '問題生成中にエラーが発生しました。少し時間をおいて再度お試しください。',
  };
}

function extractJsonText(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

const TABLE_SCHEMA = {
  type: 'object',
  description: '実験結果・観測データ・飽和水蒸気量などの表が必要な場合のみ設定する（不要なら省略可）。',
  properties: {
    caption: { type: 'string', description: '表のタイトル' },
    headers: {
      type: 'array',
      items: { type: 'string' },
      description: '列の見出し',
    },
    rows: {
      type: 'array',
      items: {
        type: 'array',
        items: { type: 'string' },
      },
      description: '各行のセル値（文字列配列）',
    },
  },
  required: ['headers', 'rows'],
};

const QUESTION_SCHEMA = {
  type: 'object',
  properties: {
    grade: {
      type: 'string',
      enum: ['1', '2', '3'],
      description: '対象学年（1, 2, 3のいずれか）',
    },
    field: {
      type: 'string',
      enum: ['physics', 'chemistry', 'biology', 'earth'],
      description: '理科の分野',
    },
    unit: {
      type: 'string',
      description: '具体的な単元名（日本語）',
    },
    type: {
      type: 'string',
      enum: ['multiple_choice', 'short_answer', 'calculation', 'descriptive'],
      description: '出題形式',
    },
    difficulty: {
      type: 'string',
      enum: ['basic', 'standard', 'advanced'],
      description: '難易度',
    },
    question: {
      type: 'string',
      description: '問題文。改行を適切に使って読みやすく記述する。計算問題では必要な数値や条件を漏れなく明記する。',
    },
    tableData: TABLE_SCHEMA,
    choices: {
      type: 'array',
      items: { type: 'string' },
      description: 'multiple_choice の場合のみ、ちょうど4つの選択肢を「ア. ...」「イ. ...」「ウ. ...」「エ. ...」のようにラベル付きで返す。それ以外の形式では空配列または省略。',
    },
    answer: {
      type: 'string',
      description: '模範解答。4択の場合は choices の中の正解文字列をそのまま完全に一致させて書く（例: "ア. 光合成"）。',
    },
    acceptedAnswers: {
      type: 'array',
      items: { type: 'string' },
      description: '一問一答・計算問題での別表記（ひらがな、化学式、単位付きなど）。',
    },
    unitLabel: {
      type: 'string',
      description: '計算問題の解答欄の横に表示する単位（例: "Ω", "A", "V", "g", "%", "J", "cm", "km/s"）。不要なら空文字。',
    },
    hint: {
      type: 'string',
      description: '解くための1〜2文のヒント。答えそのものは書かない。',
    },
    explanation: {
      type: 'string',
      description: '中学生が読んで納得できる丁寧で正確な解説。計算問題では途中式を必ず示す。',
    },
    keyPoint: {
      type: 'string',
      description: 'テストで覚えておくべき最重要ポイント（1文で簡潔に）。',
    },
    commonMistake: {
      type: 'string',
      description: '中学生が特によくする間違い・注意点（1文で簡潔に）。',
    },
    rubricPoints: {
      type: 'array',
      items: { type: 'string' },
      description: '思考・記述問題における採点観点（2〜3個の短い箇条書き）。',
    },
  },
  required: [
    'grade',
    'field',
    'unit',
    'type',
    'difficulty',
    'question',
    'answer',
    'hint',
    'explanation',
    'keyPoint',
  ],
};

const SECTION_SCHEMA = {
  type: 'object',
  properties: {
    grade: { type: 'string', enum: ['1', '2', '3'] },
    field: { type: 'string', enum: ['physics', 'chemistry', 'biology', 'earth'] },
    unit: { type: 'string', description: 'この大問の単元名' },
    title: { type: 'string', description: '大問の簡潔なテーマ（例：銅の酸化と質量の変化）' },
    leadText: {
      type: 'string',
      description: '大問全体の共通の実験・観察の設定文（リード文）。小問(1)(2)...がすべてこの設定を共有できるように具体的に書く。',
    },
    tableData: TABLE_SCHEMA,
    subQuestions: {
      type: 'array',
      items: QUESTION_SCHEMA,
      description: 'この大問に含まれる小問の配列（(1), (2), (3)... の順に基礎から応用へ展開する）',
    },
  },
  required: ['grade', 'field', 'unit', 'title', 'leadText', 'subQuestions'],
};

const FLAT_WORKSHEET_SCHEMA = {
  type: 'object',
  properties: {
    suggestedTitle: {
      type: 'string',
      description: 'このプリントにふさわしい簡潔な日本語タイトル（25文字以内）',
    },
    questions: {
      type: 'array',
      items: QUESTION_SCHEMA,
      description: '生成された練習問題の配列',
    },
  },
  required: ['suggestedTitle', 'questions'],
};

const GROUPED_WORKSHEET_SCHEMA = {
  type: 'object',
  properties: {
    suggestedTitle: {
      type: 'string',
      description: 'このプリントにふさわしい簡潔な日本語タイトル（25文字以内）',
    },
    sections: {
      type: 'array',
      items: SECTION_SCHEMA,
      description: '生成された大問の配列',
    },
  },
  required: ['suggestedTitle', 'sections'],
};

const SYSTEM_INSTRUCTION = `あなたは日本の公立中学校で長年教えてきた熟練の理科教員であり、定期テストおよび高校入試問題の専門作成者です。
文部科学省の学習指導要領に厳密に準拠し、印刷して生徒にそのまま配布できる正確で良質な理科プリントを作成します。

【厳守ルール】
1. 科学的正確性を最優先する。計算問題では必ず自分自身で検算し、割り切れない不自然な数値や矛盾した条件を出題しない。
2. 4択問題（multiple_choice）では、choices は必ず「ア. 」「イ. 」「ウ. 」「エ. 」の4つにし、answer は正解の選択肢文字列と完全に一致させる。正解の位置（ア〜エ）は偏らないよう分散させる。
3. 大問構成（sections）では、各「大問」に具体的な実験・観察・観測のリード文（leadText）と必要に応じた共通データ表（tableData）を設け、小問（subQuestions）は必ずそのリード文・表と完全に連動させて出題する（基礎→標準→考察・計算の順が望ましい）。
4. 実際の問題用紙にふさわしい簡潔な常体（「〜を求めよ。」「〜として最も適切なものを1つ選べ。」など）を使う。ただし解説・ヒントは親しみやすく丁寧な文体にする。
5. 化学式の下付き文字はUnicode（H₂O, CO₂, CuO, O₂, H₂, HCl, NaOH, MgO 等）を見やすく使う。
6. 記述問題（descriptive）では rubricPoints に採点観点となるキーワードを2〜3個必ず含める。
7. 計算問題（calculation）の unitLabel には適切な単位を入れる。
8. 同じプリント内で問題内容や問われる用語が重複しないようバリエーションを持たせる。`;

const FIELD_JP: Record<string, string> = {
  all: '全分野（物理・化学・生物・地学）',
  physics: '物理（エネルギー分野）',
  chemistry: '化学（粒子分野）',
  biology: '生物（生命分野）',
  earth: '地学（地球分野）',
};

const DIFF_JP: Record<string, string> = {
  basic: '基礎（用語確認・教科書の太字レベル）',
  standard: '標準（定期テストの平均〜やや難レベル）',
  advanced: '応用（高校入試・実験考察・複合計算レベル）',
};

const TYPE_JP: Record<string, string> = {
  multiple_choice: '4択問題（multiple_choice）',
  short_answer: '一問一答・語句記述（short_answer）',
  calculation: '計算問題（calculation）',
  descriptive: '思考・記述問題（descriptive）',
};

const SWAP_ACTION_JP: Record<string, string> = {
  similar: '同じ原理・計算手順・考え方が身についているか確認できる「類題」にしてください（数値や物質・生物・状況を変更）。',
  replace: '同じ学年・単元・難易度・出題形式で、別の知識や切り口を問う新しい問題に差し替えてください。',
  to_descriptive: '同じ単元・テーマを扱い、理由やしくみを自分の言葉で説明させる「思考・記述問題（descriptive）」に変更してください。',
  to_calculation: '同じ単元・テーマを扱い、数値やデータから計算して求める「計算問題（calculation）」に変更してください（必ず検算してきれいな数値に）。',
  to_multiple_choice: '同じ単元・テーマを扱い、ア〜エから選ぶ「4択問題（multiple_choice）」に変更してください。',
  to_short_answer: '同じ単元・テーマを扱い、語句や化学式で簡潔に答える「一問一答・語句記述（short_answer）」に変更してください。',
  easier: '同じ単元・テーマで、教科書の基本レベルに近づけて少し易しくした問題に変更してください。',
  harder: '同じ単元・テーマで、実験考察や複合計算など少し難しくした応用問題に変更してください。',
};

function sanitizeQuestion(
  q: Record<string, unknown>,
  index: number,
  fallbackGrade: string,
  fallbackField: string,
  fallbackUnit: string,
  fallbackDifficulty: string
) {
  return {
    id: `q-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    number: index + 1,
    grade: q.grade === '1' || q.grade === '2' || q.grade === '3' ? q.grade : (fallbackGrade === 'all' ? '2' : fallbackGrade),
    field:
      q.field === 'physics' || q.field === 'chemistry' || q.field === 'biology' || q.field === 'earth'
        ? q.field
        : (fallbackField === 'all' ? 'physics' : fallbackField),
    unit: typeof q.unit === 'string' && q.unit.trim() ? q.unit.trim() : fallbackUnit,
    type:
      q.type === 'multiple_choice' ||
      q.type === 'short_answer' ||
      q.type === 'calculation' ||
      q.type === 'descriptive'
        ? q.type
        : 'short_answer',
    difficulty:
      q.difficulty === 'basic' || q.difficulty === 'standard' || q.difficulty === 'advanced'
        ? q.difficulty
        : fallbackDifficulty,
    question: typeof q.question === 'string' ? q.question : '',
    tableData:
      q.tableData &&
      typeof q.tableData === 'object' &&
      Array.isArray((q.tableData as { headers?: unknown }).headers) &&
      Array.isArray((q.tableData as { rows?: unknown }).rows) &&
      (q.tableData as { headers: unknown[] }).headers.length > 0
        ? q.tableData
        : undefined,
    choices: Array.isArray(q.choices) && q.choices.length > 0 ? q.choices : undefined,
    answer: typeof q.answer === 'string' ? q.answer : '',
    acceptedAnswers: Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [],
    unitLabel: typeof q.unitLabel === 'string' ? q.unitLabel : '',
    hint: typeof q.hint === 'string' ? q.hint : '',
    explanation: typeof q.explanation === 'string' ? q.explanation : '',
    keyPoint: typeof q.keyPoint === 'string' ? q.keyPoint : '',
    commonMistake: typeof q.commonMistake === 'string' ? q.commonMistake : undefined,
    rubricPoints: Array.isArray(q.rubricPoints) ? q.rubricPoints : undefined,
  };
}

function sanitizeSection(
  s: Record<string, unknown>,
  sIdx: number,
  fallbackGrade: string,
  fallbackField: string,
  fallbackDifficulty: string
) {
  const secGrade =
    s.grade === '1' || s.grade === '2' || s.grade === '3'
      ? s.grade
      : (fallbackGrade === 'all' ? '2' : fallbackGrade);
  const secField =
    s.field === 'physics' || s.field === 'chemistry' || s.field === 'biology' || s.field === 'earth'
      ? s.field
      : (fallbackField === 'all' ? 'physics' : fallbackField);
  const secUnit = typeof s.unit === 'string' && s.unit.trim() ? s.unit.trim() : '総合';
  const rawSubs = Array.isArray(s.subQuestions) ? s.subQuestions : [];

  return {
    id: `sec-${Date.now()}-${sIdx}-${Math.random().toString(36).slice(2, 7)}`,
    number: sIdx + 1,
    grade: secGrade,
    field: secField,
    unit: secUnit,
    title: typeof s.title === 'string' && s.title.trim() ? s.title.trim() : `大問${sIdx + 1}`,
    leadText: typeof s.leadText === 'string' ? s.leadText : '',
    tableData:
      s.tableData &&
      typeof s.tableData === 'object' &&
      Array.isArray((s.tableData as { headers?: unknown }).headers) &&
      Array.isArray((s.tableData as { rows?: unknown }).rows) &&
      (s.tableData as { headers: unknown[] }).headers.length > 0
        ? s.tableData
        : undefined,
    subQuestions: rawSubs.map((q, qi) =>
      sanitizeQuestion(
        q as Record<string, unknown>,
        qi,
        secGrade,
        secField,
        secUnit,
        fallbackDifficulty
      )
    ),
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/generate-problems', async (req, res) => {
  try {
    const {
      grade = '2',
      field = 'all',
      units = [],
      difficulty = 'standard',
      structure = 'grouped',
      questionCount = 5,
      sectionCount = 2,
      subQuestionsPerSection = 3,
      questionTypes = ['multiple_choice', 'short_answer'],
      orderInstruction = '',
      customFocus = '',
    } = req.body ?? {};

    const validTypes = Array.isArray(questionTypes) && questionTypes.length > 0
      ? questionTypes
      : ['multiple_choice', 'short_answer'];

    const gradeText = grade === 'all' ? '中学1〜3年（全学年・高校入試総復習）' : `中学${grade}年`;
    const fieldText = FIELD_JP[String(field)] ?? FIELD_JP.all;
    const diffText = DIFF_JP[String(difficulty)] ?? DIFF_JP.standard;
    const unitText = Array.isArray(units) && units.length > 0 ? units.join('、') : '指定された学年・分野からバランスよく選定';
    const typesText = validTypes.map((t) => TYPE_JP[String(t)] ?? String(t)).join('、');

    const extraNotes = [
      orderInstruction && String(orderInstruction).trim() ? `・出題オーダー: ${String(orderInstruction).trim()}` : '',
      customFocus && String(customFocus).trim() ? `・追加の要望: ${String(customFocus).trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const ai = getAiClient();

    if (structure === 'grouped') {
      const secCount = Math.min(Math.max(Number(sectionCount) || 2, 1), 8);
      const subCount = Math.min(Math.max(Number(subQuestionsPerSection) || 3, 1), 8);

      const prompt = `次の条件で、中学校の定期テスト・入試形式の「大問＋小問」構成の理科プリントを作成してください。

- 構成: 大問 ${secCount} 題 × 各大問に小問 ${subCount} 問（合計 ${secCount * subCount} 問）
- 対象学年: ${gradeText}
- 分野: ${fieldText}
- 単元: ${unitText}
- 難易度: ${diffText}
- 出題形式（必ずこの中からバランスよく組み合わせる）: ${typesText}
${extraNotes}

各大問では、具体的な実験・観察・観測のリード文（leadText）と必要に応じた共通の表（tableData）を用意し、その中に小問（subQuestions）をちょうど ${subCount} 問ずつ含めてください。各大問の小問はリード文・表と確実に連動させ、計算問題は必ず検算してください。`;

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GROUPED_WORKSHEET_SCHEMA,
        },
      });

      const parsed = JSON.parse(extractJsonText(interaction.output_text));
      if (!parsed || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
        res.status(502).json({ error: '大問データの形式が正しく生成されませんでした。もう一度お試しください。' });
        return;
      }

      const sections = parsed.sections.map((s: Record<string, unknown>, sIdx: number) =>
        sanitizeSection(s, sIdx, String(grade), String(field), String(difficulty))
      );

      res.json({
        structure: 'grouped',
        suggestedTitle:
          typeof parsed.suggestedTitle === 'string' && parsed.suggestedTitle.trim()
            ? parsed.suggestedTitle.trim()
            : `${gradeText} 理科 確認テスト`,
        sections,
        questions: [],
      });
      return;
    }

    // Flat question list mode
    const count = Math.min(Math.max(Number(questionCount) || 5, 1), 30);
    const prompt = `次の条件で中学生の理科の練習問題をちょうど ${count} 問作成してください。

- 対象学年: ${gradeText}
- 分野: ${fieldText}
- 単元: ${unitText}
- 難易度: ${diffText}
- 出題形式（必ずこの中からバランスよく組み合わせる）: ${typesText}
- 問題数: ${count}問
${extraNotes}

各問題に適切な hint、explanation、keyPoint、commonMistake を必ず付け、実験・観測問題には必要に応じて tableData を活用してください。計算問題は必ず検算して正確な数値にしてください。`;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: SYSTEM_INSTRUCTION,
      input: prompt,
      store: false,
      generation_config: { thinking_level: 'medium' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: FLAT_WORKSHEET_SCHEMA,
      },
    });

    const parsed = JSON.parse(extractJsonText(interaction.output_text));
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      res.status(502).json({ error: '問題データの形式が正しく生成されませんでした。もう一度お試しください。' });
      return;
    }

    const questions = parsed.questions.map((q: Record<string, unknown>, index: number) =>
      sanitizeQuestion(q, index, String(grade), String(field), '総合', String(difficulty))
    );

    res.json({
      structure: 'flat',
      suggestedTitle:
        typeof parsed.suggestedTitle === 'string' && parsed.suggestedTitle.trim()
          ? parsed.suggestedTitle.trim()
          : `${gradeText} 理科 練習問題`,
      questions,
      sections: [],
    });
  } catch (error) {
    console.error('generate-problems error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/similar-problem', async (req, res) => {
  try {
    const {
      question,
      mode = 'similar',
      action,
      customInstruction = '',
      sectionContext,
    } = req.body ?? {};
    if (!question || typeof question !== 'object') {
      res.status(400).json({ error: '元の問題データが見つかりません。' });
      return;
    }

    const resolvedAction = String(action || mode || 'similar');
    const actionText =
      customInstruction && String(customInstruction).trim()
        ? `次の要望に従って、この1問だけを作り直してください：${String(customInstruction).trim()}`
        : SWAP_ACTION_JP[resolvedAction] ?? SWAP_ACTION_JP.similar;

    const sectionBlock =
      sectionContext && typeof sectionContext === 'object'
        ? `
【この小問が属する大問の共通設定（必ずこのリード文・表と矛盾しない問題にすること）】
大問テーマ: ${sectionContext.title ?? ''}
リード文: ${sectionContext.leadText ?? ''}
${sectionContext.tableData ? `共通データ表: ${JSON.stringify(sectionContext.tableData)}` : ''}`
        : '';

    const prompt = `${actionText}
${sectionBlock}

【元の問題】
学年: 中学${question.grade}年
分野: ${FIELD_JP[String(question.field)] ?? question.field}
単元: ${question.unit}
出題形式: ${TYPE_JP[String(question.type)] ?? question.type}
難易度: ${DIFF_JP[String(question.difficulty)] ?? question.difficulty}
問題文: ${question.question}
正解: ${question.answer}

新しく1問だけ作成して返してください。`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: SYSTEM_INSTRUCTION,
      input: prompt,
      store: false,
      generation_config: { thinking_level: 'medium' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: QUESTION_SCHEMA,
      },
    });

    const q = JSON.parse(extractJsonText(interaction.output_text));
    const sanitized = sanitizeQuestion(
      q,
      (Number(question.number) || 1) - 1,
      String(question.grade),
      String(question.field),
      String(question.unit || '総合'),
      String(question.difficulty || 'standard')
    );

    res.json({ question: sanitized });
  } catch (error) {
    console.error('similar-problem error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/regenerate-section', async (req, res) => {
  try {
    const {
      section,
      questionTypes = ['multiple_choice', 'short_answer', 'calculation'],
      difficulty = 'standard',
      customInstruction = '',
    } = req.body ?? {};
    if (!section || typeof section !== 'object') {
      res.status(400).json({ error: '元の大問データが見つかりません。' });
      return;
    }

    const subCount = Math.min(Math.max(Number(section.subQuestions?.length) || 3, 1), 8);
    const validTypes = Array.isArray(questionTypes) && questionTypes.length > 0
      ? questionTypes
      : ['multiple_choice', 'short_answer', 'calculation'];
    const typesText = validTypes.map((t) => TYPE_JP[String(t)] ?? String(t)).join('、');

    const prompt = `次の大問を、同じ学年・分野・単元で「別の実験・観察テーマ」の新しい大問1題（小問ちょうど ${subCount} 問）に作り直してください。

- 対象学年: 中学${section.grade}年
- 分野: ${FIELD_JP[String(section.field)] ?? section.field}
- 単元: ${section.unit}
- 難易度: ${DIFF_JP[String(difficulty)] ?? DIFF_JP.standard}
- 出題形式: ${typesText}
- 元のテーマ（これとは別の切り口にすること）: ${section.title ?? ''}
${customInstruction && String(customInstruction).trim() ? `- 追加の要望: ${String(customInstruction).trim()}` : ''}`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: SYSTEM_INSTRUCTION,
      input: prompt,
      store: false,
      generation_config: { thinking_level: 'medium' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SECTION_SCHEMA,
      },
    });

    const parsed = JSON.parse(extractJsonText(interaction.output_text));
    const nextSection = sanitizeSection(
      parsed,
      (Number(section.number) || 1) - 1,
      String(section.grade),
      String(section.field),
      String(difficulty)
    );

    res.json({ section: nextSection });
  } catch (error) {
    console.error('regenerate-section error:', error);
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
