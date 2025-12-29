export const Button = ({ children, onClick, variant = 'primary', className = '', ...props }) => {
    const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2";
    const variants = {
        primary: "bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-900/20 active:scale-95",
        secondary: "bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200",
        danger: "bg-red-500 hover:bg-red-600 text-white",
        ghost: "text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-neutral-800",
    };

    return (
        <button className={`${baseStyle} ${variants[variant]} ${className}`} onClick={onClick} {...props}>
            {children}
        </button>
    );
};

export const Card = ({ children, className = '' }) => (
    <div className={`bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl shadow-sm ${className}`}>
        {children}
    </div>
);
