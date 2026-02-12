export interface ProfileTheme {
    backgroundColor: string;
    textColor: string;
    borderColor: string;
    backgroundGradient?: string;
    fontFamily: string;
    fontSize: number;
    borderStyle: string;
    padding: number;
    borderRadius: number;
    animation: string;
}
export declare const presetThemes: {
    name: string;
    theme: ProfileTheme;
}[];
