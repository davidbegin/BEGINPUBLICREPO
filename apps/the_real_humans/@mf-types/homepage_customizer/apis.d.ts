
    export type RemoteKeys = 'homepage_customizer/ThemeCustomizer';
    type PackageType<T> = T extends 'homepage_customizer/ThemeCustomizer' ? typeof import('homepage_customizer/ThemeCustomizer') :any;
