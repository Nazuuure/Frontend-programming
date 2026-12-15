import styles from './TextInput.module.css';

type TextInputProps = {
    value: string | number;
    onChange?: (value: string) => void;
    className?: string;
    placeholder?: string;
} & (
    | {
          multiline: true;
          autoFocus?: boolean;
          style?: React.CSSProperties;
          onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
          onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
      }
    | {
          multiline?: false;
          title?: string;
          autoFocus?: boolean;
          onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
          type?: 'text' | 'color' | 'number';
          ref?: React.Ref<HTMLInputElement>;
      }
);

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
