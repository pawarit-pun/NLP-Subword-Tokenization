// ข้อความตัวอย่างสำหรับ DEMO — กดปุ่มใน Examples เพื่อใส่ลงในช่อง Text
// เนื้อหาเขียนขึ้นเอง (สไตล์บทความ Wikipedia ภาษาอังกฤษ ให้ใกล้เคียงข้อมูลเทรน WikiText-103)
// ตัวเลข/บริษัท/อีเมลใน "Finance" เป็นข้อมูลสมมติ
// เพิ่ม/แก้ตัวอย่างได้โดยเพิ่ม object ในอาร์เรย์ (group: 'short' | 'long')

export const SAMPLES = [
  // ---------------------------- SHORT ----------------------------
  {
    id: 'basic',
    group: 'short',
    label: 'Basic',
    text: 'The cat sat on the mat.',
  },
  {
    id: 'rare',
    group: 'short',
    label: 'Rare words',
    text: 'Pneumonoultramicroscopic antidisestablishmentarianism is unbelievably rare.',
  },
  {
    id: 'numbers',
    group: 'short',
    label: 'Numbers',
    text: 'The 2026 budget rose 3.5% to $1,200,000 on 12/31, up from 1,000.',
  },
  {
    id: 'names',
    group: 'short',
    label: 'Names & accents',
    text: "Ayola performed Shakespearean plays in Cádiz; naïve café owners rewrote it as e-mail & well-known tweets #NLP.",
  },
  {
    id: 'code',
    group: 'short',
    label: 'Code & URL',
    text: 'Call get_user_id() to fetch user_42 from https://example.com/api/v1/users?id=42&sort=desc and log it.',
  },
  {
    id: 'thai',
    group: 'short',
    label: 'Thai (edge case)',
    text: 'สวัสดีครับ Hello world! ทดสอบภาษาไทย',
  },

  // ----------------------------- LONG ----------------------------
  {
    id: 'history',
    group: 'long',
    label: 'History',
    text: `The printing press transformed how knowledge moved through Europe in the fifteenth century. Around 1440, the goldsmith Johannes Gutenberg began experimenting in Mainz with movable metal type, an oil-based ink, and a modified screw press adapted from those used for wine and olives. The first major book produced with the new method, the Gutenberg Bible, appeared around 1455 and is usually described as a technical and aesthetic triumph. Within fifty years, printing shops had opened in more than two hundred cities, and millions of books were in circulation. Scholars could now compare identical copies of a text, errors were easier to correct between editions, and prices fell sharply. Historians still debate how much the press alone caused the Reformation and the Scientific Revolution, but nearly all agree that cheap, standardized, and widely distributed text changed education, religion, and politics for centuries afterward.`,
  },
  {
    id: 'tech',
    group: 'long',
    label: 'Tech',
    text: `In June 2017, a team of researchers at Google published a paper titled Attention Is All You Need, which introduced the Transformer architecture. Earlier sequence models, such as recurrent neural networks, processed text one word at a time, which made training slow and long-range dependencies hard to learn. The Transformer replaced recurrence with self-attention, a mechanism that lets every position in a sentence look at every other position at once. Because these computations can run in parallel on modern accelerators, models could be trained on far larger datasets than before. Before any of this happens, however, raw text must be converted into numbers. Subword tokenization solves this by splitting rare words into smaller, reusable pieces, so that a vocabulary of about thirty thousand entries can still represent unfamiliar words such as unbelievably or electroencephalography without resorting to an unknown token.`,
  },
  {
    id: 'finance',
    group: 'long',
    label: 'Finance',
    text: `Harbor Lane Foods reported net sales of $1,248,500,000 for fiscal 2026, an increase of 7.4% over the prior year's $1,162,300,000. Operating income rose 12.1% to $186.3 million, while earnings per share reached $2.45, compared with $2.19 in 2025. The company opened 38 new stores between January 3 and December 31, bringing the total to 1,204 locations across 17 states. Management expects 2027 sales growth of 5%-6% and capital spending of roughly $90 million-$100 million. Online orders accounted for 18.6% of revenue, up from 14.9%, and the average basket size grew from $48.70 to $52.15. In a statement released at 6:30 p.m. (EST) on 02/14/2027, the chief executive said, "We're pleased with the results, and we remain focused on well-run stores, faster delivery, and fresher products." Questions can be sent to investors@harborlanefoods.example or posted with the hashtag #HLF2026.`,
  },
  {
    id: 'multilingual',
    group: 'long',
    label: 'Accents & names',
    text: `After a long weekend in Zürich and Kraków, Renée and José Müller-García visited a small café near the Praça da República in São Paulo, where the owner, Françoise Dupont, served crème brûlée and jalapeño empanadas. They later toured the Château de Versailles, listened to Dvořák's opera Rusalka at the Národní divadlo in Prague, and bought three jalapeños and a piñata at the Mercado de San Miguel in Madrid. Back at the hotel, Renée e-mailed her colleague Åsa Lindqvist about the façade, the déjà vu, and the über-popular smörgåsbord, while José practiced the Czech phrase děkuji and the Polish word dziękuję until midnight.`,
  },
]

export const SAMPLE_GROUPS = [
  { key: 'short', label: 'Short' },
  { key: 'long', label: 'Long' },
]
