import DOMPurify from 'dompurify';
import { cn } from '@/lib/utils';

interface RichTextContentProps {
    content: string;
    className?: string;
}

export function RichTextContent({ content, className }: RichTextContentProps) {
    const isHtml = /<\/?[a-z][\s\S]*>/i.test(content);

    if (!isHtml) {
        return (
            <div className={cn('whitespace-pre-line leading-relaxed', className)}>
                {content}
            </div>
        );
    }

    const sanitized = DOMPurify.sanitize(content, {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'blockquote'],
        ALLOWED_ATTR: [],
    });

    return (
        <div
            className={cn('siarisa-richtext leading-relaxed', className)}
            dangerouslySetInnerHTML={{ __html: sanitized }}
        />
    );
}
