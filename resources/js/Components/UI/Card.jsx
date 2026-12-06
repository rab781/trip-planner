/**
 * Card: satu komponen kartu dengan header, body, dan footer opsional.
 * Satu level bayangan (shadow-sm), pemisah utama berupa border tipis.
 */
export default function Card({ className = '', children, ...props }) {
    return (
        <div
            {...props}
            className={`rounded-card border border-secondary bg-main shadow-sm ${className}`}
        >
            {children}
        </div>
    );
}

export function CardHeader({ className = '', children, ...props }) {
    return (
        <div
            {...props}
            className={`border-b border-secondary px-5 py-4 sm:px-6 ${className}`}
        >
            {children}
        </div>
    );
}

export function CardBody({ className = '', children, ...props }) {
    return (
        <div {...props} className={`px-5 py-5 sm:px-6 sm:py-6 ${className}`}>
            {children}
        </div>
    );
}

export function CardFooter({ className = '', children, ...props }) {
    return (
        <div
            {...props}
            className={`flex items-center gap-3 border-t border-secondary px-5 py-4 sm:px-6 ${className}`}
        >
            {children}
        </div>
    );
}
