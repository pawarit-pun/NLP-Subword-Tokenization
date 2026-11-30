// ข้อมูลโมเดลที่เทรนจริง (แสดงใน Hero) — อ้างอิงจากไฟล์ในโปรเจกต์:
//  BPE        : tokenizers/bpe/tokenizer/train_info.json
//  WordPiece  : tokenizers/wordpiece/train_wordpiece.py + wordpiece1_tokenizer.json
//  Unigram    : tokenizers/unigram (โมเดล unigram_32000_sf0.75_it8) + unigram_tokenizer.json
// ถ้าเทรนใหม่ ให้แก้ค่าที่นี่

export const MODEL_INFO = {
  dataset: 'WikiText-103',
  models: {
    BPE: {
      vocabSize: 32000,
      params: {
        min_frequency: 2,
        min_char_freq: 10,
        merges: '31,587',
        train_sample: '100,000 lines',
      },
    },
    WordPiece: {
      vocabSize: 32000,
      params: {
        min_frequency: 2,
        limit_alphabet: 1000,
        prefix: '##',
        lowercase: 'false',
      },
    },
    Unigram: {
      vocabSize: 32000,
      params: {
        shrinking_factor: 0.75,
        n_sub_iterations: 8,
        unk_id: 0,
        pre_tokenizer: 'Whitespace',
      },
    },
  },
}
