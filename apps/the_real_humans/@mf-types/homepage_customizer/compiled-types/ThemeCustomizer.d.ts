import { type ProfileTheme } from './presets';
import './ThemeCustomizer.css';
interface ThemeCustomizerProps {
    currentTheme: ProfileTheme | null;
    onPreview: (theme: ProfileTheme) => void;
    onApply: (theme: ProfileTheme) => void;
    onReset: () => void;
}
export default function ThemeCustomizer({ currentTheme, onPreview, onApply, onReset, }: ThemeCustomizerProps): import("react/jsx-runtime").JSX.Element;
export {};
