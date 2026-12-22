import styles from './TextInput.module.css';

type SingleLineProps = {
    multiline?: false;
    type?: 'text' | 'color' | 'number' | 'email' | 'password';
    id?: string;
    name?: string;
    title?: string;
    autoComplete?: string;
    errorId?: string;
    required?: boolean;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
    ref?: React.Ref<HTMLInputElement>;
};

type MultilineProps = {
    multiline: true;
    style?: React.CSSProperties;
    onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
};

type TextInputProps = {
    value: string | number;
    onChange?: (value: string) => void;
    className?: string;
    placeholder?: string;
    autoFocus?: boolean;
} & (SingleLineProps | MultilineProps);

function TextInput(props: TextInputProps) {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        props.onChange?.(event.target.value);
    };

    if (props.multiline) {
        const { value, placeholder, className, autoFocus, style, onBlur, onKeyDown } = props;
        return (
            <textarea
                value={value}
                placeholder={placeholder}
                className={className}
                autoFocus={autoFocus}
                style={style}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
                onChange={handleChange}
            />
        );
    }

    const { ref, type, value, placeholder, className } = props;

    return (
        <input
            id={props.id}
            name={props.name}
            autoComplete={props.autoComplete}
            required={props.required}
            aria-invalid={props.errorId ? true : undefined}
            aria-describedby={props.errorId}
            title={props.title}
            autoFocus={props.autoFocus}
            onKeyDown={props.onKeyDown}
            ref={ref}
            type={type ?? 'text'}
            value={value}
            placeholder={placeholder}
            className={`${styles.inputField} ${className || ''}`}
            onChange={handleChange}
        />
    );
}

export default TextInput;
