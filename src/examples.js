export const colors = ['#845def', '#4e94ed', '#f1a23c', '#2bb793', '#e57494', '#677280']
export const uid = () => crypto.randomUUID()
export const titleOf = (n) => n.title.trim() || 'Untitled'
export const wordsOf = (node) =>
  node.text ??
  (node.type === 'hardBreak'
    ? ' '
    : (node.content || [])
        .map(wordsOf)
        .join(['heading', 'paragraph'].includes(node.type) ? '' : ' ')
        .trim())
const t = (text, ...marks) => ({ type: 'text', text, marks: marks.map((type) => ({ type })) })
const p = (...items) => ({
  type: 'paragraph',
  content: items.map((v) => (typeof v === 'string' ? t(v) : v)),
})
const h = (text) => ({ type: 'heading', attrs: { level: 2 }, content: [t(text)] })
const list = (...rows) => ({
  type: 'bulletList',
  content: rows.map(([a, b]) => ({ type: 'listItem', content: [p(t(a, 'bold'), b)] })),
})
export const paper = (title = '', book = 'ml', content = [p()], extra = {}) => ({
  id: uid(),
  type: 'note',
  book,
  title,
  body: { type: 'doc', content },
  favorite: false,
  style: 'ruled',
  font: 'hand',
  ...extra,
})
export function examples() {
  const book = (id, title, i) => ({ type: 'book', id, title, color: colors[i] })
  const sample = (id, title, folder, ...content) => paper(title, folder, content, { id })
  const rows = [
    book('ml', 'Machine Learning', 0),
    book('web', 'Web Development', 1),
    book('math', 'Mathematics', 2),
    book('ideas', 'Personal', 3),
    book('java', 'Java', 4),
    {
      ...sample(
        'network',
        'Neural Networks',
        'ml',
        p(
          'A neural network is a set of connected ',
          t('neurons', 'highlight'),
          { type: 'hardBreak' },
          ' that learn to recognize patterns in data.',
        ),
        h('How it works'),
        { type: 'network' },
        h('Key concepts'),
        list(
          ['Weights', ' control how strongly one neuron affects the next.'],
          ['Bias', ' shifts the result before activation.'],
          ['Activation', ' decides how the neuron responds.'],
        ),
        h('My example'),
        p(
          'Is it a cat? Pixels go in, the hidden layers pick up features like edges and ears, and the output gives a score for each class.',
        ),
      ),
      art: true,
      favorite: true,
    },
    sample(
      'gradient',
      'Gradient Descent',
      'ml',
      p(
        'Imagine walking downhill in the fog. Feel the slope under your feet, take a small step downhill, and repeat.',
      ),
      h('What is the learning rate?'),
      p(
        'It controls how large a step we take. Too large and we can overshoot. Too small and progress is slow.',
      ),
      h('What are we minimizing?'),
      p('A loss function that measures the cost of wrong predictions.'),
    ),
    sample(
      'fit',
      'Overfitting',
      'ml',
      p('A model can memorize the practice questions and still fail the exam.'),
      h('How do I spot it?'),
      p('Training loss keeps dropping while validation loss starts rising.'),
      h('What can help?'),
      p('Try earlier stopping, simpler models, or more varied examples.'),
    ),
    sample(
      'react',
      'React state',
      'web',
      p('State is a component’s memory between renders.'),
      h('When do I use state?'),
      p(
        'When a change should be reflected on screen. A counter needs to remember the last number it showed.',
      ),
    ),
    sample(
      'vector',
      'Vectors',
      'math',
      p('A vector can describe a movement with a size and a direction.'),
      h('Vector addition'),
      p(
        'Put the tail of the next arrow at the tip of the first. Draw an arrow from the start to the final tip.',
      ),
    ),
    sample(
      'teach',
      'Learning by teaching',
      'ideas',
      p('Close the book. Explain one idea to a friend in a sentence.'),
      h('Where did I hesitate?'),
      p('That is the part to revisit. Rewrite it using an example from everyday life.'),
    ),
  ]
  return rows.map((r, i) => ({ ...r, updated: 100 - i }))
}
