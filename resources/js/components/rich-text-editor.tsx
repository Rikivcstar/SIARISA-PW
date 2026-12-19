import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Quote,
    Redo2,
    Underline as UnderlineIcon,
    Undo2,
} from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
    value: string;
    onChange: (html: string, plainTextLength?: number) => void;
    placeholder?: string;
    className?: string;
    minHeightClassName?: string;
}

export function RichTextEditor({
    value,
    onChange,
    placeholder = 'Tulis rincian kegiatan di sini...',
    className,
    minHeightClassName = 'min-h-[160px]',
}: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: false,
                codeBlock: false,
            }),
            Underline,
            Placeholder.configure({
                placeholder,
            }),
        ],
        content: value || '',
        editorProps: {
            attributes: {
                class: cn(
                    'siarisa-richtext focus:outline-none px-3.5 py-3 text-xs sm:text-sm text-foreground leading-relaxed',
                    minHeightClassName,
                ),
            },
        },
        onUpdate: ({ editor: currentEditor }) => {
            const html = currentEditor.getHTML();
            const textLen = currentEditor.getText().trim().length;
            onChange(textLen === 0 ? '' : html, textLen);
        },
    });

    useEffect(() => {
        if (!editor) return;
        const incoming = value || '';
        if (editor.getHTML() !== incoming) {
            editor.commands.setContent(incoming, { emitUpdate: false });
        }
    }, [editor, value]);

    if (!editor) {
        return (
            <div
                className={cn(
                    'rounded-2xl border border-border bg-background p-3 text-xs text-muted-foreground',
                    minHeightClassName,
                    className,
                )}
            >
                Memuat editor...
            </div>
        );
    }

    const tools = [
        {
            label: 'Tebal (Bold)',
            icon: Bold,
            active: editor.isActive('bold'),
            action: () => editor.chain().focus().toggleBold().run(),
        },
        {
            label: 'Miring (Italic)',
            icon: Italic,
            active: editor.isActive('italic'),
            action: () => editor.chain().focus().toggleItalic().run(),
        },
        {
            label: 'Garis Bawah',
            icon: UnderlineIcon,
            active: editor.isActive('underline'),
            action: () => editor.chain().focus().toggleUnderline().run(),
        },
        {
            label: 'Daftar Poin',
            icon: List,
            active: editor.isActive('bulletList'),
            action: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
            label: 'Daftar Bernomor',
            icon: ListOrdered,
            active: editor.isActive('orderedList'),
            action: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
            label: 'Kutipan / Catatan',
            icon: Quote,
            active: editor.isActive('blockquote'),
            action: () => editor.chain().focus().toggleBlockquote().run(),
        },
    ];

    return (
        <div
            className={cn(
                'overflow-hidden rounded-2xl border border-border bg-background focus-within:border-foreground transition-colors',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-1 border-b border-border bg-muted/40 px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-1">
                    {tools.map((tool) => {
                        const Icon = tool.icon;
                        return (
                            <button
                                key={tool.label}
                                type="button"
                                onClick={tool.action}
                                title={tool.label}
                                aria-label={tool.label}
                                className={cn(
                                    'flex size-7 items-center justify-center rounded-lg text-xs transition-colors cursor-pointer',
                                    tool.active
                                        ? 'bg-[#181A20] text-[#D2F442]'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                <Icon className="size-3.5" />
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().undo().run()}
                        disabled={!editor.can().undo()}
                        title="Undo"
                        aria-label="Undo"
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35 cursor-pointer"
                    >
                        <Undo2 className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().redo().run()}
                        disabled={!editor.can().redo()}
                        title="Redo"
                        aria-label="Redo"
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35 cursor-pointer"
                    >
                        <Redo2 className="size-3.5" />
                    </button>
                </div>
            </div>

            <EditorContent editor={editor} />
        </div>
    );
}
