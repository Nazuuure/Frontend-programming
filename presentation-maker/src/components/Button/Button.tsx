import styles from './Button.module.css';

type ButtonProps = React.ComponentProps<'button'>;
export default function Button({ className = styles.button, ...props }: ButtonProps) {
    return <button type="button" className={className} {...props} />;
}
