import React, { useState, useEffect, useRef } from 'react'
import {
  useEditor,
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditorState,
} from '@tiptap/react'
import { Node } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import {
  Bold,
  Italic,
  Underline,
  Highlighter,
  Undo2,
  Redo2,
  ChevronDown,
  List,
  ListOrdered,
  ListChecks,
  Image as Photo,
  PenLine,
  Link2,
  Heading2,
  Type,
  PenTool,
  Check,
  RemoveFormatting,
} from 'lucide-react'
import { Brain, Network } from './Art'
import { Flow } from './Walkthrough'
import { Drawing } from './Ink'
const embed = (name, view) =>
  Node.create({
    name,
    atom: true,
    group: 'block',
    selectable: true,
    addAttributes() {
      return { strokes: { default: [] }, lesson: { default: 0 } }
    },
    renderHTML() {
      return ['div', { 'data-type': name }]
    },
    addNodeView() {
      return ReactNodeViewRenderer(view)
    },
  })
const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, defaultProtocol: 'https' },
  }),
  Highlight.configure({ multicolor: true }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Image.configure({ allowBase64: true }),
  Placeholder.configure({
    placeholder: ({ editor }) => (editor.isEmpty ? 'Start writing in your own words…' : ''),
  }),
  embed('lessonFlow', ({ editor, node }) => (
    <NodeViewWrapper>
      <Flow
        index={node.attrs.lesson}
        launch={(index) => editor.options.open({ kind: 'lesson', index })}
      />
    </NodeViewWrapper>
  )),
  embed('network', ({ editor }) => (
    <NodeViewWrapper>
      <Network onOpen={() => editor.options.open({ kind: 'network' })} />
    </NodeViewWrapper>
  )),
  embed('sketch', ({ editor, node, updateAttributes }) => (
    <NodeViewWrapper>
      <button
        type="button"
        aria-label="Edit sketch"
        className="drawing"
        onClick={() =>
          editor.options.open({
            kind: 'draw',
            initial: node.attrs.strokes,
            save: (strokes) => updateAttributes({ strokes }),
          })
        }
      >
        <Drawing strokes={node.attrs.strokes} />
      </button>
    </NodeViewWrapper>
  )),
]
const highlights = ['#ffea86', '#a8efcc', '#9bd8ff', '#d4baff', '#ffb1c9']
function Toolbar({ ed, n, change, open }) {
  const [pop, setPop] = useState(''),
    [yellow, setYellow] = useState(highlights[0])
  const upload = useRef(),
    bar = useRef()
  useEffect(() => {
    const clear = (e) => {
      if (!bar.current.contains(e.target)) setPop('')
    }
    document.addEventListener('pointerdown', clear)
    return () => document.removeEventListener('pointerdown', clear)
  }, [])
  useEditorState({ editor: ed, selector: ({ transactionNumber }) => transactionNumber })
  const cmd = (action) => {
    setPop('')
    action(ed.chain().focus()).run()
  }
  function btn(Icon, title, action, active = false, disabled = false) {
    return (
      <button
        key={title}
        type="button"
        title={title}
        aria-label={title}
        className={active ? 'active' : ''}
        disabled={disabled}
        onClick={() => cmd(action)}
      >
        <Icon />
      </button>
    )
  }
  function toggle(k) {
    setPop(pop === k ? '' : k)
  }
  async function addImage(file) {
    if (!file) return
    try {
      const bitmap = await createImageBitmap(file),
        c = document.createElement('canvas')
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
      c.width = bitmap.width * scale
      c.height = bitmap.height * scale
      const ctx = c.getContext('2d')
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(bitmap, 0, 0, c.width, c.height)
      const src = c.toDataURL('image/jpeg', 0.76)
      cmd((chain) => chain.setImage({ src, alt: 'Notebook image' }))
    } catch {
      open({ kind: 'error', message: 'Choose a valid image to insert.' })
    }
  }
  return (
    <div className="toolbar-shell" ref={bar}>
      <div className="toolbar" onMouseDown={(e) => e.preventDefault()}>
        {btn(Undo2, 'Undo', (c) => c.undo(), false, !ed.can().undo())}
        {btn(Redo2, 'Redo', (c) => c.redo(), false, !ed.can().redo())}
        <i />
        <button className="fontbutton" onClick={() => toggle('font')}>
          <span>Aa</span>
          {n.font === 'hand' ? 'Handwriting' : 'Sans serif'}
          <ChevronDown />
        </button>
        <i />
        {btn(Heading2, 'Heading', (c) => c.toggleHeading({ level: 2 }), ed.isActive('heading'))}
        {btn(Bold, 'Bold', (c) => c.toggleBold(), ed.isActive('bold'))}
        {btn(Italic, 'Italic', (c) => c.toggleItalic(), ed.isActive('italic'))}
        {btn(Underline, 'Underline', (c) => c.toggleUnderline(), ed.isActive('underline'))}
        <button
          title="Highlight"
          className={'highlighter ' + (ed.isActive('highlight') ? 'active' : '')}
          style={{ '--marker': yellow }}
          onClick={() => cmd((c) => c.toggleHighlight({ color: yellow }))}
        >
          <Highlighter />
        </button>
        <button className="small" title="Highlight colors" onClick={() => toggle('color')}>
          <ChevronDown />
        </button>
        <i />
        {btn(List, 'Bullet list', (c) => c.toggleBulletList(), ed.isActive('bulletList'))}
        {btn(ListOrdered, 'Numbered list', (c) => c.toggleOrderedList(), ed.isActive('orderedList'))}
        {btn(ListChecks, 'Checklist', (c) => c.toggleTaskList(), ed.isActive('taskList'))}
        <i />
        <button
          title="Link"
          className={ed.isActive('link') ? 'active' : ''}
          onClick={() =>
            open({
              kind: 'link',
              url: ed.getAttributes('link').href,
              save: (url) =>
                cmd((c) =>
                  url
                    ? c.extendMarkRange('link').setLink({ href: url })
                    : c.extendMarkRange('link').unsetLink(),
                ),
            })
          }
        >
          <Link2 />
        </button>
        <button title="Insert image" onClick={() => upload.current.click()}>
          <Photo />
        </button>
        <input
          type="file"
          accept="image/*"
          ref={upload}
          hidden
          onChange={(e) => {
            addImage(e.target.files[0])
            e.target.value = ''
          }}
        />
        <i />
        <button
          className="draw"
          title="Draw"
          onClick={() =>
            open({
              kind: 'draw',
              save: (strokes) => cmd((c) => c.insertContent({ type: 'sketch', attrs: { strokes } })),
            })
          }
        >
          <PenLine />
          Draw
        </button>
      </div>
      {pop === 'font' && (
        <div className="popup fontpick">
          {[
            ['hand', 'Handwriting', PenTool],
            ['sans', 'Sans serif', Type],
          ].map(([font, label, I]) => (
            <button
              key={font}
              onClick={() => {
                change({ font })
                toggle('')
              }}
            >
              <I />
              {label}
              {n.font === font && <Check />}
            </button>
          ))}
        </div>
      )}
      {pop === 'color' && (
        <div className="popup colorpick">
          {highlights.map((color) => (
            <button
              title={color}
              className="swatch"
              style={{ background: color }}
              key={color}
              onClick={() => {
                setYellow(color)
                if (!ed.state.selection.empty) cmd((c) => c.setHighlight({ color }))
                setPop('')
              }}
            />
          ))}
          <button title="Clear highlight" onClick={() => cmd((c) => c.unsetHighlight())}>
            <RemoveFormatting />
          </button>
        </div>
      )}
    </div>
  )
}
export function Editor({ n, change, open, zoom }) {
  const title = useRef()
  const ed = useEditor({
    extensions,
    open,
    content: n.body,
    editorProps: {
      attributes: { 'aria-label': 'Note body', role: 'textbox' },
      handleClick: (_, pos, e) => {
        const link = e.target.closest('a')
        if (link && /^https?:/.test(link.href)) {
          window.open(link.href, '_blank', 'noopener,noreferrer')
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor }) => {
      const body = editor.getJSON()
      change({ body })
    },
  })
  useEffect(() => {
    if (ed && JSON.stringify(n.body) !== JSON.stringify(ed.getJSON()))
      ed.commands.setContent(n.body, { emitUpdate: false })
  }, [n.body, ed])
  useEffect(() => {
    if (!n.title) title.current?.focus()
  }, [])
  function resize() {
    const el = title.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = el.scrollHeight + 'px'
    }
  }
  useEffect(() => {
    resize()
    document.fonts.ready.then(resize)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [n.title, n.font, zoom])
  if (!ed) return null
  return (
    <>
      <Toolbar ed={ed} n={n} change={change} open={open} />
      <div className="page-scroll" key={n.id}>
        <div className="page-wrap" style={{ zoom: zoom / 100 }}>
          <article className={'paper ' + n.style + ' ' + n.font + (n.art ? ' illustrated' : '')}>
            <div className="holes" />
            {n.art && <Brain />}
            <div className="titlebox">
              <textarea
                ref={title}
                rows={1}
                aria-label="Note title"
                value={n.title}
                placeholder="Untitled"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    ed.commands.setTextSelection(1)
                    ed.view.focus()
                  }
                }}
                onChange={(e) => change({ title: e.target.value.replaceAll('\n', ' ') })}
              />
              {n.title && (
                <svg className="swoosh" viewBox="0 0 320 17" preserveAspectRatio="none">
                  <path d="M4 12Q140 -3 315 9Q305 13 304 13Q140 4 4 16" fill="#ad8cf9" />
                  <path
                    d="M15 12Q148 0 280 12"
                    fill="none"
                    stroke="#8752de"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
            <EditorContent editor={ed} />
          </article>
        </div>
      </div>
    </>
  )
}
