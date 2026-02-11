
    export type RemoteKeys = 'the_number/TheNumber';
    type PackageType<T> = T extends 'the_number/TheNumber' ? typeof import('the_number/TheNumber') :any;